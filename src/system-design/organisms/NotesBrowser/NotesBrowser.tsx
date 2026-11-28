"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { TopicCount } from "@/content";
import { MATURITIES, type Maturity } from "@/content/maturity";
import { filterNotes, type NoteFilter } from "@/content/filterNotes";
import { Button } from "@/system-design/atoms/Button";
import { Text } from "@/system-design/atoms/Text";
import { FilterBar } from "@/system-design/molecules/FilterBar";
import { NoteCard, type NoteCardData } from "@/system-design/molecules/NoteCard";
import { EmptyState } from "@/system-design/organisms/EmptyState";
import styles from "./NotesBrowser.module.css";

interface NotesBrowserProps {
  /** Public notes, already sorted newest-`tended`-first (D6); dev builds may
   * append drafts (D2) — this component hides them until "author view" is on. */
  notes: NoteCardData[];
  topics: TopicCount[];
}

const EMPTY_FILTER: NoteFilter = { maturity: "all", topic: null };

function readMaturityParam(raw: string | null): Maturity | "all" {
  return raw && MATURITIES.includes(raw as Maturity) ? (raw as Maturity) : "all";
}

function buildQuery(filter: NoteFilter): string {
  const params = new URLSearchParams();
  if (filter.maturity !== "all") params.set("maturity", filter.maturity);
  if (filter.topic) params.set("topic", filter.topic);
  const qs = params.toString();
  return qs ? `/notes?${qs}` : "/notes";
}

function resultLabel(count: number, filter: NoteFilter, author: boolean): string {
  const parts = [`${count} note${count === 1 ? "" : "s"}`];
  if (filter.topic) parts[0] += ` in "${filter.topic}"`;
  if (filter.maturity !== "all") parts.push(filter.maturity);
  if (author) parts.push("incl. drafts");
  return parts.join(" · ");
}

/**
 * `/notes` client island — the prototype's `renderNoteResults()`. Owns the
 * active filter state (D3: synced to `?maturity=&topic=` so a filtered view
 * is shareable) and the dev-only "author view" (D2: drafts arrive already
 * appended to `notes` in dev builds; this component hides them by default
 * and only ever offers the toggle outside production).
 */
export function NotesBrowser({ notes, topics }: NotesBrowserProps) {
  const router = useRouter();

  // Start from the unfiltered state so the server prerender (where there is no
  // `window`/query) renders EVERY note into the static HTML — the SEO + no-JS
  // fallback (D1). Deliberately NOT `useSearchParams`, which would de-opt this
  // subtree to client-only rendering and strip the cards from the static HTML.
  const [filter, setFilter] = useState<NoteFilter>(EMPTY_FILTER);
  const [author, setAuthor] = useState(false);

  // Apply a shared URL's filter after hydration (progressive enhancement, like
  // ThemeToggle's localStorage read) so `/notes?maturity=…&topic=…` is
  // shareable without sacrificing the server-rendered list.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next: NoteFilter = {
      maturity: readMaturityParam(params.get("maturity")),
      topic: params.get("topic"),
    };
    if (next.maturity !== "all" || next.topic !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFilter(next);
    }
  }, []);

  const showAuthorToggle = process.env.NODE_ENV !== "production";
  // Deliberate defence-in-depth, NOT dead logic: in production `notes` already
  // excludes drafts (the page feeds `getPublicNotes()`), but this second filter
  // guarantees a draft can never render unless we're outside production AND the
  // author explicitly opted in. Do not "simplify" it away — it's the privacy gate.
  const baseNotes = showAuthorToggle && author ? notes : notes.filter((note) => !note.draft);
  const visible = filterNotes(baseNotes, filter);

  function handleFilterChange(next: NoteFilter) {
    setFilter(next);
    router.replace(buildQuery(next), { scroll: false });
  }

  function clearFilters() {
    handleFilterChange(EMPTY_FILTER);
  }

  return (
    <div className={styles.root}>
      <FilterBar
        value={filter}
        topics={topics}
        onChange={handleFilterChange}
        showAuthorToggle={showAuthorToggle}
        author={author}
        onAuthorChange={setAuthor}
      />

      <Text as="p" variant="mono" size="meta" className={styles.resultcount}>
        {resultLabel(visible.length, filter, author)}
      </Text>

      {visible.length === 0 ? (
        <EmptyState
          title="Nothing growing here yet"
          message="No notes match that combination of filters. Try a different maturity or topic."
          action={
            <Button type="button" variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className={styles.notes}>
          {visible.map((note) => (
            <NoteCard key={note.slug} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
