import type { ReactNode } from "react";
import styles from "./Figure.module.css";

interface FigureProps {
  /** Short mono label above the diagram, e.g. "push → live". */
  title?: string;
  /** One-sentence takeaway under the diagram, in body serif. */
  caption?: string;
  children: ReactNode;
}

/**
 * The card shell every in-note diagram sits in: `<figure>` + optional mono
 * label + `<figcaption>`. The label is deliberately not a heading, so diagrams
 * never leak into the note's table of contents.
 */
export function Figure({ title, caption, children }: FigureProps) {
  return (
    <figure className={styles.root}>
      {title ? <div className={styles.label}>{title}</div> : null}
      <div className={styles.body}>{children}</div>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}
