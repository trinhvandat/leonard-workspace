import type { CSSProperties } from "react";
import { Figure, type DiagramTone } from "@/system-design/molecules/Figure";
import { groupZones } from "./zones";
import styles from "./FlowDiagram.module.css";

export interface FlowStep {
  label: string;
  /** Mono detail under the label, e.g. a command or a port. */
  sub?: string;
  /** Consecutive steps with the same zone are boxed together (e.g. "VPS"). */
  zone?: string;
  tone?: DiagramTone;
  /** Dimmed, dashed node — a step that is skipped or thrown away. */
  muted?: boolean;
}

interface FlowDiagramProps {
  steps: FlowStep[];
  title?: string;
  caption?: string;
  /** A dot travels the steps on a loop. Off → a static diagram. Defaults to on. */
  animate?: boolean;
}

/** Inline custom properties only — positions/indices, never colours. */
type VarStyle = CSSProperties & Record<`--${string}`, string | number>;

/**
 * A left-to-right flow of steps (a pipeline, a request path), optionally
 * grouped into dashed zones. Rendered as an ordered list so it reads as a
 * sequence without the picture. The animation is CSS-only (see the module
 * stylesheet), so a note page still ships no client JS.
 */
export function FlowDiagram({ steps, title, caption, animate = true }: FlowDiagramProps) {
  const zones = groupZones(steps);
  const moving = animate && steps.length > 1;
  const trackStyle: VarStyle = { "--n": steps.length };

  return (
    <Figure title={title} caption={caption}>
      <div
        className={[styles.stage, zones.length > 0 ? styles.zoned : ""].join(" ")}
        style={trackStyle}
      >
        {zones.length > 0 ? (
          <div className={styles.zones} aria-hidden="true">
            {zones.map((zone) => (
              <div
                key={`${zone.label}-${zone.start}`}
                className={styles.zone}
                style={{ gridColumn: `${zone.start + 1} / ${zone.end + 2}` }}
              >
                <span className={styles.zoneLabel}>{zone.label}</span>
              </div>
            ))}
          </div>
        ) : null}
        <ol className={[styles.track, moving ? styles.moving : ""].join(" ")}>
          {steps.map((step, index) => {
            const nodeStyle: VarStyle = { "--i": index };
            return (
              <li
                key={`${step.label}-${index}`}
                className={[styles.node, step.muted ? styles.muted : ""].join(" ")}
                data-tone={step.tone ?? "neutral"}
                style={nodeStyle}
              >
                <span className={styles.label}>{step.label}</span>
                {step.sub ? <span className={styles.sub}>{step.sub}</span> : null}
                {step.zone ? <span className={styles.srOnly}> ({step.zone})</span> : null}
                {step.muted ? <span className={styles.srOnly}> (skipped)</span> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </Figure>
  );
}
