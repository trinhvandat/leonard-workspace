# PRP — Topics (`/topics` + `/topics/[tag]`)

- **Status:** Draft — awaiting decision confirmation (D1–D7) and go-ahead to implement
- **Created:** 2026-11-28
- **Scope:** The two static routes `/topics` (index) and `/topics/[tag]` (detail), matching the `#topics` screens of the approved prototype (`screenTopics()` + `screenTopic(tag)`). No change to `/notes`, `/notes/[slug]`, `/about`, or `/` beyond one shared-helper extraction (D5).
- **Source of truth (UI):** Artifact `ABRSw9FFi9Z68kKWUioQB1`, `screenTopics()` / `screenTopic(tag)` and the `.pagehead`/`.crumb`/`.notes`/`.note`/`.mat` CSS. The prototype wins over prose; match it in both themes.
- **Source of truth (scope):** `docs/PRD.md` §5 (routes `/topics`, `/topics/[tag]`), §4 (draft rule — drafts excluded from every public surface, including topic pages), §6 (topic browsing), §3 (design system).
- **Owner agents:** `content-architect` (topic derivations + Phase-2-safe shape), `content-tester` (pure derivation tests), `ui-builder` (`TopicCard`, both pages), `nextjs-reviewer` (review pass).

---

## 1. Goal

Ship the two topic routes that the rest of the site already links to but that do not yet exist:

- **`/topics`** — a static index: `PageHead` ("Wander by topic"), then a newest-first-by-count stack of **topic cards**, each showing `#tag`, its note count, and a one-line preview of the topic's flagship note. Each card links to `/topics/[tag]`.
- **`/topics/[tag]`** — a static per-topic page generated for every public topic: `PageHead` (`#tag`, "{n} notes growing under this topic"), a newest-`tended`-first list of `NoteCard`s for that topic, and a "← all topics" link back to the index. Unknown or draft-only tags 404.

This route pair is almost entirely **composition of already-built pieces** (§2). The only new UI is one **`TopicCard`** molecule (the index card — the prototype's topic-flavoured `.note`); the only new logic is two small, pure **topic derivations** in the content layer. The substance of this PRP is the §5 decisions — chiefly the prototype's "Most tended" label-vs-logic mismatch (D2) and how the topic-detail route generates statically and handles unknown tags (D3).

**Why now / what it unblocks:** the nav "Topics" link (`SiteHeader`), the home "Wander by topic" chips (`WanderByTopic`), and every `#tag` pill (`TopicChipList` / `Tag`) **already** point at `/topics` and `/topics/[tag]` — those links currently 404. This PRP makes the whole topic-navigation surface resolve and closes the Phase-1 route list (`/`, `/notes`, `/notes/[slug]`, `/about` are done; `/topics` + `/topics/[tag]` are the last ones).

## 2. What already exists — reuse, do not rebuild

Confirmed by survey of `src/content/`, `src/system-design/`, and `src/app/` on 2026-11-28.

**Content data API** (`src/content/index.ts` + pure `src/content/derive.ts`) — tested, consume as-is:

| Need on these pages | Call | Status |
|---|---|---|
| Topic → count (public), sorted count desc, topic asc | `topicCounts()` → `TopicCount[]` | exists |
| Public note count / topic count for the index sub-copy | `getPublicNotes().length` · `topicCounts().length` (or `stats()`) | exists |
| All public notes (drafts already excluded) | `getPublicNotes()` → `Note[]` | exists |
| **Public notes for one topic**, newest-tended first | `getNotesByTopic(tag)` | **NEW (§3)** |
| **Per-topic summary + flagship note** (index cards) | `topicSummaries()` | **NEW (§3)** |

`selectPublic` already enforces the draft rule (`derive.ts`), so topic pages never surface a draft as long as the new derivations are fed public notes (they will be).

**Components — reuse unchanged:**

- `NoteCard({ note })` — the per-note card on `/topics/[tag]`, identical to its use on `/` and `/notes`. Accepts the lighter `NoteCardData` projection (§3 / D5).
- `PageHead({ crumb, title, sub })` — the `.pagehead` crumb + `h1` + sub, on both pages. Already reused by `/about` and `/notes`.
- `Container width="content"` (~712px) — the prototype's `.wrap` on both topic screens.
- `Button` / `Link` atoms — the "← all topics" control (prototype's `.tg` ghost button).
- `SiteHeader` / `SiteFooter` via `layout.tsx`.

**Maturity ordering already exists:** `MATURITIES = ["seedling","budding","evergreen"]` (`src/content/maturity.ts`) — rank is the array index. Reuse `MATURITIES.indexOf(maturity)` for "most ripe" (D2); do **not** reintroduce the prototype's ad-hoc `matRank` map.

**Conventions** (match existing components): one folder per component = `Component.tsx` + `Component.module.css` + `index.ts` + colocated `Component.test.tsx`; props via named `interface`; CSS Modules → **semantic tokens only** (design-lint fails on raw hex outside `tokens/`); server component unless it needs state; flip the `REGISTRY.md` row in the same change.

## 3. Content / data work (do first — pure, testable, pages render on top)

Two pure derivations in `src/content/derive.ts`, wired through `src/content/index.ts`, unit-tested by `content-tester` before any UI consumes them. Both take their notes as an argument (callers pass **public** notes) so they stay Velite-free and testable — matching the existing `computeTopicCounts` pattern.

```ts
// derive.ts — pure
/** Public notes carrying `tag`, newest `tended` first (slug asc tiebreak). */
export function selectByTopic(notes: readonly Note[], tag: string): Note[]

export interface TopicSummary {
  topic: string;
  count: number;
  representative: Note; // the topic's flagship note (D2)
}
/** One summary per topic, same order as computeTopicCounts (count desc, topic asc). */
export function computeTopicSummaries(notes: readonly Note[]): TopicSummary[]
```

```ts
// index.ts — wires the real public data
export function getNotesByTopic(tag: string): Note[]  // selectByTopic(getPublicNotes(), tag)
export function topicSummaries(): TopicSummary[]       // computeTopicSummaries(getPublicNotes())
```

- **`selectByTopic`** — filter to notes whose `topics` include `tag`, sort newest `tended` first (prototype: `b.tended.localeCompare(a.tended)`), `slug` asc tiebreak for determinism. Unknown tag → `[]`.
- **`computeTopicSummaries`** — group public notes by topic, carry the count, and pick a **representative** note per topic. Order mirrors `computeTopicCounts` (count desc, topic asc) so the index matches the home "Wander by topic" ordering. The representative is the **most ripe** note (highest `MATURITIES.indexOf`), tiebreak newest `tended`, then `slug` asc (see **D2** — this is the prototype's logic; its card *label* says "Most tended" but it sorts by maturity).
- **`content-tester` (RED→GREEN):** `selectByTopic` — topic-only match, newest-first order, unknown-tag → `[]`, drafts excluded (feed a draft-containing set, assert absent). `computeTopicSummaries` — correct counts, representative = most-ripe with the tiebreak, order matches `topicCounts`, drafts excluded. PRD §7 names topic browsing as required behavior.

Keeping both pure means the index and detail pages share one tested source, and (Phase-2-safe) the same shape could later come from the Spring Boot API without touching the UI.

## 4. Components to build

Layered bottom-up; each consumes tokens only and maps to a prototype class.

### Molecule (`src/system-design/molecules/`)

| Component | Maps to prototype | Acceptance |
|---|---|---|
| `TopicCard` **(NEW)** | `screenTopics()`'s topic-flavoured `.note` button | A single link to `/topics/[tag]`. Top row: `#tag` label (prototype renders it in the berry/`--color-berry` ink via the `.mat` slot) + a right-aligned `{count} note(s)` meta (`.dt`). Then `h3` = the tag, then a one-line preview: `Most ripe: <em>{representative.title}</em>` (copy per **D2**). Props: `interface TopicCardProps { topic: string; count: number; representativeTitle: string }` (or accept a `TopicSummary` and read `.title` off it — confirm in D1). Reuses the card shell look (`--card`/`--line`/`--shadow-sm`, hover lift) but is **topic-bound**, so it is a distinct component from `NoteCard` (which is note-bound: maturity badge, tended line, `/notes/[slug]` link). New `REGISTRY.md` row. |

> `NoteCard` is deliberately **not** force-fit here: the index card has no maturity badge, no tended date, no dek, and links to a topic, not a note. ~30% overlap (card shell) is shared via tokens, not by overloading `NoteCard`.

### Pages

**`src/app/topics/page.tsx`** — server component, fully static:
- `export const metadata` → `title: "Topics — Leonard"`, `description` (e.g. "Browse Leonard's Garden by topic — follow a thread as deep as it goes.").
- Fetch `topicSummaries()`; render `<Container width="content">` → `PageHead` (crumb `garden / topics`, title "Wander by topic", sub `` `${topicCounts().length} living topics across ${getPublicNotes().length} notes. Follow a thread as deep as it goes.` ``) → a `.notes` **vertical stack** (D6) of `TopicCard`s.
- No params, no client JS.

**`src/app/topics/[tag]/page.tsx`** — server component, static via `generateStaticParams`:
- `generateStaticParams()` → one entry per public topic (`topicCounts().map(({ topic }) => ({ tag: topic }))`). Drafts contribute no topics (public-only source), so no draft-only topic is ever generated (D3).
- `generateMetadata({ params })` → `title: \`#${tag} — Leonard\``, description = `` `{n} notes growing under this topic.` `` (or a short fixed line).
- Body: `const notes = getNotesByTopic(tag); if (!notes.length) notFound();` → `<Container width="content">` → `PageHead` (crumb `garden / topics / {tag}`, title `#{tag}`, sub `` `${notes.length} note${notes.length !== 1 ? "s" : ""} growing under this topic.` ``) → `.notes` list of `NoteCard` (projected, newest-tended first) → a "← all topics" ghost `Button`/`Link` to `/topics`.
- Unknown / draft-only `tag` → `notFound()` (D3). Because the route is generated only for real public topics and 404s otherwise, **`EmptyState` is not needed on `/topics/[tag]`** — correct the `EmptyState` REGISTRY "Used by" note, which currently anticipates a topic-page empty state (reassessed here).

## 5. Decisions (confirm before build)

- **D1 — Topic-index card = new `TopicCard` molecule (recommended).** Build a dedicated, presentational `TopicCard` rather than overloading `NoteCard`. The two share only the card shell (tokens), not structure. *Alt: a `NoteCard` "topic" mode — rejected, it would fork one component across two unrelated link targets and metadata sets.* Confirm the prop shape (discrete `topic`/`count`/`representativeTitle` **vs** a whole `TopicSummary`). **Recommend discrete props** (keeps the molecule free of the content-layer type).
- **D2 — "Most tended" label vs most-ripe logic (recommended: pick most-ripe, relabel to "Most ripe:").** The prototype's card text says *"Most tended:"* but its code selects the most *mature* note (`matRank` sort), not the most recently tended — a label/logic mismatch. Recommend keeping the **most-ripe** selection (it surfaces each topic's flagship/strongest note) and fixing the **label to "Most ripe:"** for truth-in-labeling. *Alts:* (a) honour the label literally → representative = newest `tended`; (b) keep the prototype's exact wording **and** its maturity logic (ships the known mismatch — rejected). Confirm which; everything downstream (`computeTopicSummaries`, the card copy) follows this choice.
- **D3 — Topic-detail static generation + unknown tag (recommended).** `generateStaticParams` over public topic slugs; `getNotesByTopic(tag)` empty → `notFound()`. Mirrors `/notes/[slug]`. Consequence: no topic-page empty state is reachable, so `EmptyState` is **not** used here (update its registry note). Confirm.
- **D4 — Topic slug = raw topic string, exact match (recommended).** Topics are already lowercase-kebab (`ai-systems`, `spring-boot`), used verbatim as the `[tag]` param — no separate slugification, exact (case-sensitive) match against `note.topics`, consistent with the existing `TopicChipList`/`Tag` hrefs (`/topics/${topic}`). URL-encoding is a non-issue for kebab topics. Confirm (and confirm no case-folding needed).
- **D5 — Extract the shared `NoteCard` projection (recommended).** `toCardData(note) → NoteCardData` currently lives inline in `src/app/notes/page.tsx`; `/topics/[tag]` needs the identical projection. Extract it to a shared helper (e.g. `src/system-design/molecules/NoteCard/toCardData.ts`, beside `dek.ts`) and have both pages import it. *(On `/topics/[tag]` there's no client island, so passing a full `Note` would also work — but reusing the projection keeps card rendering identical and avoids shipping `raw`/`body` into the server component's props tree.)* Confirm the helper's home.
- **D6 — Topics index layout = vertical stack (recommended: match prototype).** `screenTopics()` renders its cards in `.notes` (a single-column flex stack), **not** a grid. Match it. *Alt: a responsive grid — out of scope / not in the mockup.* Confirm.
- **D7 — Index sub-copy counts (recommended).** Use `topicCounts().length` ("living topics") and `getPublicNotes().length` ("notes") for the index sub, matching the prototype's `${tc.length} living topics across ${PUBLIC.length} notes`. Confirm (vs pulling both from `stats()`).

## 6. Validation gates (definition of done)

1. **Content-layer tests (`content-tester`, RED→GREEN):** `selectByTopic` (topic match, newest-first order, unknown→`[]`, drafts excluded) and `computeTopicSummaries` (counts, most-ripe representative + tiebreak, order matches `topicCounts`, drafts excluded). Plus a `TopicCard` render test (links to `/topics/[tag]`, shows count + representative line).
2. `npm run typecheck` (`tsc --noEmit`) clean (also runs via the edit hook).
3. `npm run content` (`velite build --strict`) still strict-passes (no schema change expected); `npm run design-lint` + `npm run lint` + Prettier pass on every changed file (no raw hex outside `tokens/`).
4. `npm run build` succeeds; **`/topics` is statically generated and a `/topics/[tag]` page is emitted for every public topic**; the production output contains **no draft-only topic** and no draft note text. Internal links resolve: the nav "Topics" link, the home "Wander by topic" chips, and every `#tag` pill now land on a real page; topic-page `NoteCard`s link to real notes (dead-link count stays 0).
5. `nextjs-reviewer` pass on the diff — App Router (static routes, `generateStaticParams`, `generateMetadata`, `notFound`), a11y (cards are real links; "← all topics" is a labelled control), prototype fidelity — CRITICAL/HIGH addressed before merge (separate lane; **no self-approval**).
6. **Visual check vs prototype in both themes**, desktop and mobile: `/topics` index (card stack, `#tag`/count/representative line), a `/topics/[tag]` page (note list, sub count, "← all topics" back-link), and a 404 for a bogus tag. Both light **and** dark.
7. `REGISTRY.md` updated: `TopicCard` added as `built`; `NoteCard`/`PageHead`/`EmptyState` "Used by" notes reconciled (`EmptyState` no longer claims `/topics/[tag]`).
8. **Recorded evidence for Leonard (required, not optional — memory: _always-manual-test-and-record_):** `npm run dev`, open `/topics`, **record a GIF** (claude-in-chrome `gif_creator`) showing it runs — scroll the topic index, click a topic card through to `/topics/[tag]`, click "← all topics" back, follow a home/nav topic link into the page, and the theme toggle in **light and dark** at desktop and mobile widths. Save with a meaningful name and **send Leonard the recording**. Comes **after** the `nextjs-reviewer` pass (gate 5), not instead of it.

## 7. Out of scope

The full SEO surface (OpenGraph images, `sitemap.xml`, RSS — later PRP); any `/notes`, `/notes/[slug]`, `/about`, or `/` change beyond the D5 `toCardData` extraction; multi-topic / combined topic filtering; server-side search; a responsive grid for the topic index (D6 keeps the prototype's stack); per-topic maturity filtering on `/topics/[tag]` (the mockup shows a plain list — reuse `/notes` with `?topic=` if that's ever wanted).

## 8. Task list (execution order)

1. **Derivations** (`content-architect` designs shape + `content-tester` tests, RED→GREEN): `selectByTopic` + `computeTopicSummaries` in `derive.ts`, wired as `getNotesByTopic` / `topicSummaries` in `index.ts`; confirm `npm run content` still strict-passes.
2. **Shared projection** (`ui-builder`, D5): extract `toCardData` → shared helper; repoint `src/app/notes/page.tsx` to it (behaviour-preserving; existing `/notes` tests/build stay green).
3. **`TopicCard`** (`ui-builder`, D1/D2): molecule + `.module.css` (token-pure) + `index.ts` + render test + `REGISTRY.md` row.
4. **`/topics` page** (`ui-builder`, D6/D7): `src/app/topics/page.tsx` — metadata, `topicSummaries()`, `PageHead`, `TopicCard` stack.
5. **`/topics/[tag]` page** (`ui-builder`, D3/D4): `src/app/topics/[tag]/page.tsx` — `generateStaticParams`, `generateMetadata`, `getNotesByTopic` + `notFound`, `PageHead`, `NoteCard` list, "← all topics".
6. **Gates §6:** typecheck → `npm run content` → design-lint/lint/prettier → `next build` + "every topic generated / no draft topic" assert + dead-link check → `nextjs-reviewer` → visual check (both themes, both widths) → update `REGISTRY.md`.
7. **Record evidence (gate §6.8):** `npm run dev`, drive `/topics` → `/topics/[tag]` → back, in the browser; record the GIF (light + dark, desktop + mobile), save with a meaningful name, and **send Leonard the recording** before calling the work done.
8. Branch `feat/topics` off `main`; Conventional Commits; `/pr` (no AI attribution per `git-flow`).

## 9. Agent orchestration graph

Agents from `.claude/agents/`. CLAUDE.md rule: authoring and review are **separate lanes** — authors never approve their own work; `nextjs-reviewer` is read-only and runs as a distinct pass.

| Agent | Role | Lane | When |
|---|---|---|---|
| `content-architect` | Design `selectByTopic` / `computeTopicSummaries` shape; confirm D2 representative rule + Phase-2 safety | author | Phase A |
| `content-tester` | Tests for both derivations + `TopicCard` render (RED→GREEN) | author/test | Phase A (paired) |
| `ui-builder` | `toCardData` extraction, `TopicCard`, both pages | author | Phases B–C, + fixes |
| `nextjs-reviewer` | Reviews the TS/Next diff — static routes, `generateStaticParams`/`notFound`, a11y, prototype fidelity (read-only) | review | after Phase C |
| `/verify-build` (command) | `content` + `tsc` + `next build` + topic-coverage/dead-link asserts | gate | after Phase C |

**Dependency flow** (layers import only from below):

```
Phase A  derivations (pure)   ◀──RED/GREEN──▶  content-tester: selectByTopic + topicSummaries + TopicCard tests   (PARALLEL pair)
                     │  (logic green)
Phase B  ui-builder:  toCardData extraction (repoint /notes) · TopicCard   (independent siblings)
                     │
Phase C  ui-builder:  app/topics/page.tsx · app/topics/[tag]/page.tsx   (server, static)
                     │  (code complete)
        ┌─────────────┴─────────────┐
        ▼ gate (parallel)           ▼ review lane
   /verify-build                nextjs-reviewer
        └─────────────┬─────────────┘
                      ▼
            fixes (ui-builder) ⇄ re-review  until clean + approved
                      ▼
   ui-builder: npm run dev → drive /topics → /topics/[tag] → back → record GIF
   (light+dark · desktop+mobile · index→detail→index · nav/home link resolves)
            → SEND LEONARD THE RECORDING  (gate §6.8, required)
                      ▼
          update REGISTRY.md → branch feat/topics → /pr
```

**Parallelism:** two points — (1) Phase A derivations ↔ their tests; (2) after Phase C, `/verify-build` (mechanical) and `nextjs-reviewer` (judgment) run concurrently. Phase B's two pieces are small and independent, so one focused `ui-builder` pass beats fanning out.

---
**Review checkpoint:** D1–D7 stand as recommended. The two that most change the shape are **D2** (resolve the prototype's "Most tended" label-vs-most-ripe-logic mismatch — recommend most-ripe + relabel) and **D3** (static generation per public topic + `notFound`, which removes the need for `EmptyState` here). Give the go-ahead (or adjust any decision) and implementation proceeds from Phase A — **no code until then**.
