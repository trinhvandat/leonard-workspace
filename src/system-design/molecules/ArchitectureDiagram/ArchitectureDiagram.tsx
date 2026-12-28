import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { Figure, type DiagramTone } from "@/system-design/molecules/Figure";
import styles from "./ArchitectureDiagram.module.css";

/** Inline custom properties only — indices and sizes, never colours. */
type VarStyle = CSSProperties & Record<`--${string}`, string | number>;

interface StepProps {
  /** Off the animated request path: drawn, but never lights up. */
  idle?: boolean;
  /** Position on the request path. Set by `ArchitectureDiagram`, never by authors. */
  step?: number;
}

export interface ArchNodeProps extends StepProps {
  label: string;
  sub?: string;
  tone?: DiagramTone;
}

export interface ArchBoxProps extends StepProps {
  /** The boundary's name, e.g. "VPS". */
  label: string;
  children: ReactNode;
}

export interface ArchGroupProps {
  /** Siblings that the previous item fans out to, stacked in a column. */
  children: ReactNode;
  /**
   * Step of the first member on the path, so the arrow into the group lights
   * up with it. Set by `ArchitectureDiagram`, never by authors.
   */
  step?: number;
}

function stepStyle(step: number | undefined): VarStyle | undefined {
  return step === undefined ? undefined : { "--i": step };
}

function itemClass(step: number | undefined, ...extra: string[]): string {
  return [styles.item, step === undefined ? "" : styles.stepped, ...extra].join(" ");
}

/** One component on the map — a browser, a proxy, a service. */
export function ArchNode({ label, sub, tone, step }: ArchNodeProps) {
  return (
    <li className={itemClass(step)} style={stepStyle(step)}>
      <div className={styles.card} data-tone={tone ?? "neutral"}>
        <span className={styles.label}>{label}</span>
        {sub ? <span className={styles.sub}>{sub}</span> : null}
      </div>
    </li>
  );
}

/** A boundary that holds other items — a server, a network, a cloud account. */
export function ArchBox({ label, children, step }: ArchBoxProps) {
  const boxStyle: VarStyle = { ...stepStyle(step), "--span": Children.count(children) };
  return (
    <li className={itemClass(step, styles.box)} style={boxStyle}>
      <div className={styles.frame}>
        <span className={styles.boxLabel}>{label}</span>
        <ol className={styles.row} aria-label={label}>
          {children}
        </ol>
      </div>
    </li>
  );
}

/** A column of siblings the previous item routes to (one arrow in, one per member out). */
export function ArchGroup({ children, step }: ArchGroupProps) {
  return (
    <li className={itemClass(step, styles.group)} style={stepStyle(step)}>
      <ol className={styles.stack}>{children}</ol>
    </li>
  );
}

/**
 * Walks the authored tree in document order and numbers every item on the
 * request path, so the animation can light them up one after another.
 *
 * Relies on `child.type` being the very functions exported here: the MDX
 * components map (`mdx/mdxComponents.tsx`) must register these same exports,
 * never wrappers, or nothing gets numbered (no error, just no animation).
 */
function numberSteps(children: ReactNode, counter: { next: number }): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    if (child.type === ArchNode) {
      const props = child.props as ArchNodeProps;
      return props.idle
        ? child
        : cloneElement(child as ReactElement<ArchNodeProps>, { step: counter.next++ });
    }
    if (child.type === ArchBox) {
      const props = child.props as ArchBoxProps;
      const step = props.idle ? undefined : counter.next++;
      const inner = numberSteps(props.children, counter);
      return cloneElement(child as ReactElement<ArchBoxProps>, { step }, inner);
    }
    if (child.type === ArchGroup) {
      const props = child.props as ArchGroupProps;
      const first = counter.next;
      const inner = numberSteps(props.children, counter);
      const step = counter.next > first ? first : undefined;
      return cloneElement(child as ReactElement<ArchGroupProps>, { step }, inner);
    }
    return child;
  });
}

interface ArchitectureDiagramProps {
  title?: string;
  caption?: string;
  /** Light up the request path on a loop. Off → a static map. Defaults to on. */
  animate?: boolean;
  children: ReactNode;
}

/**
 * A map of nested boundaries (`ArchBox`) and components (`ArchNode`), left to
 * right in the order a request travels. Authored as JSX in MDX:
 *
 *   <ArchitectureDiagram>
 *     <ArchNode label="browser" />
 *     <ArchBox label="VPS">
 *       <ArchNode label="Caddy" />
 *       <ArchGroup>
 *         <ArchNode label="site" />
 *         <ArchNode label="api" idle />
 *       </ArchGroup>
 *     </ArchBox>
 *   </ArchitectureDiagram>
 *
 * Rendered as nested ordered lists so it reads without the picture. The
 * animation is CSS-only, so a note page still ships no client JS.
 */
export function ArchitectureDiagram({
  title,
  caption,
  animate = true,
  children,
}: ArchitectureDiagramProps) {
  const counter = { next: 0 };
  const numbered = numberSteps(children, counter);
  const moving = animate && counter.next > 1;
  const rootStyle: VarStyle = { "--n": counter.next };

  return (
    <Figure title={title} caption={caption}>
      <div className={[styles.root, moving ? styles.moving : ""].join(" ")} style={rootStyle}>
        <ol className={[styles.row, styles.top].join(" ")}>{numbered}</ol>
      </div>
    </Figure>
  );
}
