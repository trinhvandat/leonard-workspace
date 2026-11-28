import type { Note } from "@/content";
import type { NoteCardData } from "./NoteCard";
import { extractDek } from "./dek";

/**
 * Project a full `Note` to the lighter card summary a `NoteCard` consumes:
 * `dek` precomputed server-side, and `raw`/`body` dropped so a note's compiled
 * MDX never travels further than the server (docs/plans/notes-list.md D1).
 *
 * Shared by `/notes` (feeds the client `NotesBrowser` island) and
 * `/topics/[tag]` (a server list), so both pages render identical cards from
 * one projection (docs/plans/topics.md D5).
 */
export function toCardData(note: Note): NoteCardData {
  return {
    slug: note.slug,
    title: note.title,
    topics: note.topics,
    maturity: note.maturity,
    confidence: note.confidence,
    tended: note.tended,
    draft: note.draft,
    dek: extractDek(note.raw),
  };
}
