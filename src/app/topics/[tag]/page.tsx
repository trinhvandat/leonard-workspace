import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNotesByTopic, topicCounts } from "@/content";
import { Container } from "@/system-design/layouts/Container";
import { NoteCard, toCardData } from "@/system-design/molecules/NoteCard";
import { PageHead } from "@/system-design/molecules/PageHead";
import { Tag } from "@/system-design/atoms/Tag";
import styles from "../topics.module.css";

interface TopicPageParams {
  tag: string;
}

/** Public topics only — one static page per topic (drafts contribute none). */
export function generateStaticParams(): TopicPageParams[] {
  return topicCounts().map(({ topic }) => ({ tag: topic }));
}

/**
 * Enforce the "fully static" contract: a tag outside `generateStaticParams`
 * 404s at build time rather than rendering on demand (docs/plans/topics.md D3).
 * (The identical pin on `/notes/[slug]` is a noted follow-up, out of scope here.)
 */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<TopicPageParams>;
}): Promise<Metadata> {
  const { tag } = await params;
  const count = getNotesByTopic(tag).length;
  if (count === 0) return {};

  return {
    title: `#${tag} — Leonard`,
    description: `${count} note${count !== 1 ? "s" : ""} in Leonard's Garden growing under #${tag}.`,
  };
}

/**
 * `/topics/[tag]` — every public note under one topic, newest-tended first.
 * Fully static server component (no client island), so notes are projected to
 * the shared card summary (D5). An unknown or draft-only tag has no public
 * notes and 404s (D3) — which is why no empty state is reachable here.
 */
export default async function TopicPage({ params }: { params: Promise<TopicPageParams> }) {
  const { tag } = await params;
  const notes = getNotesByTopic(tag);
  if (notes.length === 0) notFound();

  return (
    <main>
      <Container width="content">
        <PageHead
          crumb={[
            { label: "garden", href: "/" },
            { label: "topics", href: "/topics" },
            { label: tag },
          ]}
          title={`#${tag}`}
          sub={`${notes.length} note${notes.length !== 1 ? "s" : ""} growing under this topic.`}
        />
        <div className={styles.stack}>
          {notes.map((note) => (
            <NoteCard key={note.slug} note={toCardData(note)} />
          ))}
        </div>
        <Tag href="/topics" label="← all topics" className={styles.backLink} />
      </Container>
    </main>
  );
}
