import type { ReactNode } from "react";
import { Text } from "@/system-design/atoms/Text";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  /** Defaults to the prototype's cactus. */
  icon?: string;
  title: string;
  message: string;
  /** Optional slot for a recovery action (e.g. a "Clear filters" ghost Button). */
  action?: ReactNode;
  className?: string;
}

/**
 * No-results / empty-list organism — the prototype's `.empty`. General
 * enough to reuse across `/notes` (no filter match) and `/topics/[tag]` (a
 * topic with zero public notes): icon + title + message + an optional
 * action slot.
 */
export function EmptyState({ icon = "🌵", title, message, action, className }: EmptyStateProps) {
  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")}>
      <div className={styles.icon} aria-hidden="true">
        {icon}
      </div>
      <Text as="h3" variant="display" size="h3" className={styles.title}>
        {title}
      </Text>
      <Text as="p" variant="body" size="body" className={styles.message}>
        {message}
      </Text>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
