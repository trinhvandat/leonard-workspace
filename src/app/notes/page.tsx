import type { Metadata } from "next";
import { getAllNotes, getPublicNotes, topicCounts } from "@/content";
import { Container } from "@/system-design/layouts/Container";
import { toCardData } from "@/system-design/molecules/NoteCard";
import { PageHead } from "@/system-design/molecules/PageHead";
import { NotesBrowser } from "@/system-design/organisms/NotesBrowser";

export const metadata: Metadata = {
  title: "Notes — Leonard",
  description:
    "Every public note in Leonard's Garden — filter by how ripe an idea is (seedling, budding, evergreen) or narrow to a topic.",
};

/**
 * `/notes` — the whole garden. Server component: fetch + sort + project, then
 * hand the card summaries to the `NotesBrowser` client island for filtering.
 *
 * Drafts (D2): in production the source is public notes ONLY, so no draft
 * content is ever shipped. Outside production the source includes drafts (so
 * the author can preview them via the dev-only "author view"); `NotesBrowser`
 * still hides them until that toggle is on. The whole list is pre-sorted
 * newest-`tended`-first (D6) here; `filterNotes` preserves that order.
 */
export default function NotesPage() {
  const isProduction = process.env.NODE_ENV === "production";
  const source = isProduction ? getPublicNotes() : getAllNotes();
  const notes = [...source].sort((a, b) => b.tended.localeCompare(a.tended)).map(toCardData);

  return (
    <main>
      <Container width="content">
        <PageHead
          crumb={[{ label: "garden", href: "/" }, { label: "notes" }]}
          title="The whole garden"
          sub="Every public note, newest tending first. Filter by how ripe an idea is, or narrow to a topic."
        />
        <NotesBrowser notes={notes} topics={topicCounts()} />
      </Container>
    </main>
  );
}
