import NextLink from "next/link";
import type { Confidence, Maturity } from "@/content";
import { MaturityBadge } from "@/system-design/atoms/MaturityBadge";
import { Text } from "@/system-design/atoms/Text";
import { extractDek } from "./dek";
import { formatTended } from "./formatTended";
import styles from "./NoteCard.module.css";

/**
 * The shape `NoteCard` actually consumes. A full `Note` satisfies this
 * structurally (it has `raw` but no precomputed `dek`), so existing callers
 * (home, `/notes/[slug]`'s backlink rail) keep compiling unchanged. The
 * `/notes` list ships a lighter server-projected summary instead — `dek`
 * precomputed, no `raw`/`body` — so the client island never receives a
 * note's compiled MDX (docs/plans/notes-list.md D1).
 */
export interface NoteCardData {
  slug: string;
  title: string;
  topics: string[];
  maturity: Maturity;
  confidence: Confidence;
  tended: string;
  draft: boolean;
  /** Precomputed dek, when the caller already derived one server-side. */
  dek?: string;
  /** Raw MDX body, used to derive the dek when `dek` isn't precomputed. */
  raw?: string;
}

interface NoteCardProps {
  note: NoteCardData;
  className?: string;
}

/**
 * Note preview card — the prototype's `.note` / `noteCard()`. Top row is the
 * maturity badge + tended date, then title/dek/stage line. The whole card is
 * a single link to `/notes/[slug]`. Draft styling (dashed border + badge,
 * prototype `.note.draft`/`.draft-badge`) only ever renders for a card whose
 * `draft` field is true — reachable only via the dev-only author view, since
 * every public surface excludes drafts upstream (`selectPublic`).
 */
export function NoteCard({ note, className }: NoteCardProps) {
  const dek = note.dek ?? extractDek(note.raw);
  const stageLine = [...note.topics, `confidence: ${note.confidence}`].join(" · ");
  const tendedLabel = `${note.maturity === "evergreen" ? "tended " : ""}${formatTended(note.tended)}`;

  return (
    <NextLink
      href={`/notes/${note.slug}`}
      className={[styles.root, note.draft && styles.draft, className].filter(Boolean).join(" ")}
    >
      <div className={styles.top}>
        <MaturityBadge maturity={note.maturity} />
        <Text as="span" variant="mono" size="meta" className={styles.tended}>
          {tendedLabel}
        </Text>
      </div>

      <Text as="h3" variant="display" size="h3" className={styles.title}>
        {note.title}
      </Text>

      {dek && (
        <Text as="p" variant="body" size="body" className={styles.dek}>
          {dek}
        </Text>
      )}

      <Text as="p" variant="mono" size="meta" className={styles.stage}>
        {stageLine}
      </Text>

      {note.draft && (
        <Text as="span" variant="mono" size="meta" className={styles.draftBadge}>
          draft · hidden from public
        </Text>
      )}
    </NextLink>
  );
}
