import type { CSSProperties } from "react";
import { Figure, type DiagramTone } from "@/system-design/molecules/Figure";
import styles from "./CompareStacks.module.css";

export interface StackLayer {
  label: string;
  sub?: string;
  tone?: DiagramTone;
  /** Dimmed, dashed layer — something present but not yours to look after. */
  muted?: boolean;
}

export interface StackColumn {
  title: string;
  /** Top of the stack first. */
  layers: StackLayer[];
  /** A short verdict under the stack. */
  note?: string;
}

interface CompareStacksProps {
  columns: StackColumn[];
  title?: string;
  caption?: string;
}

type VarStyle = CSSProperties & Record<`--${string}`, string | number>;

/**
 * Side-by-side layer stacks — "what runs where", before vs after. Each column
 * is a titled list, so it reads without the picture. Layers rise in as the
 * figure scrolls into view where the browser supports scroll-driven
 * animation; elsewhere they are simply there.
 */
export function CompareStacks({ columns, title, caption }: CompareStacksProps) {
  return (
    <Figure title={title} caption={caption}>
      <div className={styles.grid}>
        {columns.map((column) => (
          <section key={column.title} className={styles.column} aria-label={column.title}>
            <div className={styles.title}>{column.title}</div>
            <ul className={styles.stack}>
              {column.layers.map((layer, index) => {
                const layerStyle: VarStyle = { "--i": column.layers.length - 1 - index };
                return (
                  <li
                    key={`${layer.label}-${index}`}
                    className={[styles.layer, layer.muted ? styles.muted : ""].join(" ")}
                    data-tone={layer.tone ?? "neutral"}
                    style={layerStyle}
                  >
                    <span className={styles.label}>{layer.label}</span>
                    {layer.sub ? <span className={styles.sub}>{layer.sub}</span> : null}
                  </li>
                );
              })}
            </ul>
            {column.note ? <div className={styles.note}>{column.note}</div> : null}
          </section>
        ))}
      </div>
    </Figure>
  );
}
