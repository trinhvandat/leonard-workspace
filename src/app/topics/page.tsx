import type { Metadata } from "next";
import { getPublicNotes, topicCounts, topicSummaries } from "@/content";
import { Container } from "@/system-design/layouts/Container";
import { PageHead } from "@/system-design/molecules/PageHead";
import { TopicCard } from "@/system-design/molecules/TopicCard";
import styles from "./topics.module.css";

export const metadata: Metadata = {
  title: "Topics — Leonard",
  description:
    "Browse Leonard's Garden by topic — follow a thread as deep as it goes, from seedling to evergreen.",
};

/**
 * `/topics` — the topic index. Fully static server component: one `TopicCard`
 * per public topic, ordered by note count (most-grown topics first), each a
 * link into `/topics/[tag]`. Mirrors the prototype's `screenTopics()`.
 */
export default function TopicsPage() {
  const summaries = topicSummaries();
  const topicCount = topicCounts().length;
  const noteCount = getPublicNotes().length;

  return (
    <main>
      <Container width="content">
        <PageHead
          crumb={[{ label: "garden", href: "/" }, { label: "topics" }]}
          title="Wander by topic"
          sub={`${topicCount} living topics across ${noteCount} notes. Follow a thread as deep as it goes.`}
        />
        <div className={styles.stack}>
          {summaries.map((summary) => (
            <TopicCard
              key={summary.topic}
              topic={summary.topic}
              count={summary.count}
              representativeTitle={summary.representative.title}
            />
          ))}
        </div>
      </Container>
    </main>
  );
}
