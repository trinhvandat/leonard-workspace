import NextLink from "next/link";
import { Text } from "@/system-design/atoms/Text";
import styles from "./TopicCard.module.css";

interface TopicCardProps {
  topic: string;
  count: number;
  /** Title of the topic's flagship (most-ripe) note — the preview line (D2). */
  representativeTitle: string;
  className?: string;
}

/**
 * Topic preview card — the prototype's topic-flavoured `.note` in
 * `screenTopics()`. Top row is the `#tag` label + note count, then the tag as a
 * heading, then a one-line preview of the topic's flagship note. The whole card
 * links to `/topics/[tag]`.
 *
 * Topic-bound by design, so it is a distinct molecule from `NoteCard` (which is
 * note-bound: maturity badge, tended date, `/notes/[slug]` link). The two share
 * only the card shell, via tokens (docs/plans/topics.md D1).
 */
export function TopicCard({ topic, count, representativeTitle, className }: TopicCardProps) {
  return (
    <NextLink
      href={`/topics/${topic}`}
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <div className={styles.top}>
        <Text as="span" variant="mono" size="meta" className={styles.tag}>
          #{topic}
        </Text>
        <Text as="span" variant="mono" size="meta" className={styles.count}>
          {count} {count === 1 ? "note" : "notes"}
        </Text>
      </div>

      <Text as="h3" variant="display" size="h3" className={styles.title}>
        {topic}
      </Text>

      <Text as="p" variant="body" size="body" className={styles.preview}>
        Most ripe: <em>{representativeTitle}</em>
      </Text>
    </NextLink>
  );
}
