"use client";

import type { Maturity, TopicCount } from "@/content";
import type { NoteFilter } from "@/content/filterNotes";
import { Text } from "@/system-design/atoms/Text";
import styles from "./FilterBar.module.css";

const MATURITY_OPTIONS: { value: Maturity | "all"; label: string }[] = [
  { value: "all", label: "all" },
  { value: "seedling", label: "🌱 seedling" },
  { value: "budding", label: "budding" },
  { value: "evergreen", label: "evergreen" },
];

const toneByMaturity: Record<Maturity, string> = {
  seedling: styles.seedling,
  budding: styles.budding,
  evergreen: styles.evergreen,
};

interface FilterBarProps {
  value: NoteFilter;
  topics: TopicCount[];
  onChange: (next: NoteFilter) => void;
  /** D2 — dev-only affordance; the page decides whether to render it at all. */
  showAuthorToggle?: boolean;
  author?: boolean;
  onAuthorChange?: (next: boolean) => void;
  className?: string;
}

/**
 * Controlled filter bar — the prototype's `.filters`: a maturity segmented
 * control (`.seg`) + single-select topic chips (`.topicfilter` / `.chip`),
 * plus the dev-only "author view" checkbox (`.authortoggle`, D2). Purely
 * presentational; `NotesBrowser` owns the state and the URL sync.
 */
export function FilterBar({
  value,
  topics,
  onChange,
  showAuthorToggle = false,
  author = false,
  onAuthorChange,
  className,
}: FilterBarProps) {
  function setMaturity(maturity: Maturity | "all") {
    onChange({ ...value, maturity });
  }

  function toggleTopic(topic: string) {
    onChange({ ...value, topic: value.topic === topic ? null : topic });
  }

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")}>
      <div className={styles.seg} role="group" aria-label="Filter by maturity">
        {MATURITY_OPTIONS.map((option) => {
          const isOn = value.maturity === option.value;
          const tone = option.value === "all" ? undefined : toneByMaturity[option.value];
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isOn}
              className={[styles.segButton, isOn && styles.on, isOn && tone]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setMaturity(option.value)}
            >
              <Text as="span" variant="mono" size="meta">
                {option.label}
              </Text>
            </button>
          );
        })}
      </div>

      {topics.length > 0 && (
        <div className={styles.topicfilter}>
          {topics.map(({ topic, count }) => {
            const isOn = value.topic === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={isOn}
                className={[styles.chip, isOn && styles.chipOn].filter(Boolean).join(" ")}
                onClick={() => toggleTopic(topic)}
              >
                <Text as="span" variant="mono" size="meta">
                  #{topic} <span className={styles.count}>{count}</span>
                </Text>
              </button>
            );
          })}
        </div>
      )}

      {showAuthorToggle && (
        <label className={styles.authortoggle}>
          <input
            type="checkbox"
            checked={author}
            onChange={(event) => onAuthorChange?.(event.target.checked)}
          />
          <Text as="span" variant="mono" size="meta">
            author view (show drafts)
          </Text>
        </label>
      )}
    </div>
  );
}
