# PRP — Notes list (`/notes`)

- **Status:** Draft — awaiting decision confirmation (D1–D6) and go-ahead to implement
- **Created:** 2026-11-28
- **Scope:** The static route `/notes` only, matching the `#notes` screen of the approved prototype (`screenNotes()` + `renderNoteResults()` + `listState`). The dynamic `/notes/[slug]` is already built (PR #12) and out of scope.
- **Source of truth (UI):** Artifact `ABRSw9FFi9Z68kKWUioQB1`, `screenNotes()` / `renderNoteResults()` and the `.filters`/`.seg`/`.chip`/`.authortoggle`/`.resultcount`/`.empty` CSS. The prototype wins over prose; match it.
- **Source of truth (scope):** `docs/PRD.md` §5 (route `/notes`: "lọc theo độ chín & topic"), §4 (draft rule — drafts excluded from public), §6 (lọc/duyệt theo độ chín + topic), §3 (design system).
- **Owner agents:** `content-tester` (pure filter-logic tests), `ui-builder` (FilterBar, EmptyState, NotesBrowser, page), `nextjs-reviewer` (review pass).

---

## 1. Goal

Render every **public** note as a statically generated `/notes` page: a `PageHead` ("The whole garden"), a **filter bar** (maturity segmented control + single-select topic chips), a live **result count**, a newest-`tended`-first list of `NoteCard`s, and the cactus **empty state** when a filter combination matches nothing. The initial server HTML contains all public notes (full SEO + zero-JS fallback); filtering is a small **client island** that narrows the list instantly and mirrors the active filters into the URL query so a filtered view is shareable.

This is the **first interactive list route**. The note cards, page head, container, and the entire content API already exist (§2); the new ground is the two `planned` registry components — **`FilterBar`** and **`EmptyState`** — plus a thin client **`NotesBrowser`** organism that owns filter state. The substance of this PRP is the §5 decisions: how filtering stays SSG/SEO-safe, and what "author view (show drafts)" can mean on a public static build without violating the PRD draft rule.

## 2. What already exists — reuse, do not rebuild

**Content data API** (`src/content/index.ts`) — tested, consume as-is:

| Need on this page | Call |
|---|---|
| All public notes (drafts excluded) | `getPublicNotes()` → `Note[]` |
| Topic → count (public), sorted desc | `topicCounts()` → `TopicCount[]` |
| Drafts too (dev author view only, D2) | `getAllNotes()` → `Note[]` |

`selectPublic` already enforces the draft rule (`src/content/derive.ts`), so the public surface never sees a draft unless the page deliberately opts into `getAllNotes()` in dev (D2).

**Components — reuse unchanged:**

- `NoteCard({ note })` — the card markup, link to `/notes/[slug]`, dek + maturity + tended line. It is RSC-markup only (no server-only imports), so it renders fine inside the client `NotesBrowser` island.
- `PageHead({ crumb, title, sub })` — the `.pagehead` crumb + `h1` + sub.
- `Container width="content"` (~712px) — matches the prototype's `.wrap` on this screen.
- Atoms `Text`, `Icon`, `Button`, `Tag`; organisms `SiteHeader`/`SiteFooter` (via `layout.tsx`).

**Tokens** — complete. The `.seg` segmented control and the round `.chip` filter pills are new *presentation* but use existing semantic tokens (`--color-accent`/green for active topic chip, `--color-berry`/`--color-attention` for the maturity-on states, `--card`/`--line`/`--shadow-sm`). Add no raw hex (design-lint enforces).

**Conventions** (match existing components): one folder per component = `Component.tsx` + `Component.module.css` + `index.ts`; props via named `interface`; CSS Modules → semantic tokens only; server component unless it needs state (`"use client"` only where it does); flip the `REGISTRY.md` row to `built` in the same change; colocated tests.

## 3. Filter logic (do first — pure, testable, UI renders on top)

The one piece of real logic is pure and belongs in the content layer, unit-tested before any UI consumes it. New file `src/content/filterNotes.ts`:

```ts
export interface NoteFilter { maturity: Maturity | "all"; topic: string | null; }
export function filterNotes(notes: Note[], f: NoteFilter): Note[]
```

- Filters by maturity (`"all"` = no maturity filter) then by topic (`topic === null` = no topic filter), preserving the caller's sort.
- Sort is **newest `tended` first** (prototype: `b.tended.localeCompare(a.tended)`), applied once server-side; `filterNotes` must not re-sort.
- Covered by `content-tester` (RED→GREEN): maturity-only, topic-only, combined, and no-match (→ empty array) cases. PRD §7 names "lọc/duyệt theo độ chín + topic" as required behavior.

Keeping this pure means the client island and any future server variant share one tested function, and the empty-state / result-count derive from its output trivially.

## 4. Components to build

Layered bottom-up; each consumes tokens only and maps to a prototype class.

### Molecule (`src/system-design/molecules/`)

| Component | Maps to prototype | Acceptance |
|---|---|---|
| `FilterBar` **(client)** | `.filters` → `.seg` + `.topicfilter` (`.chip`) + `.authortoggle` | Presentational, controlled: `value: NoteFilter`, `topics: TopicCount[]`, `onChange(next)`, and (D2) optional `showAuthorToggle` + `author`/`onAuthorChange`. Maturity segmented control (`all` / 🌱 seedling / budding / evergreen) with the `.seg button.on` active states (berry/green per `matClass`); single-select topic chips (`.chip.on` green-soft); wraps on narrow widths (`flex-wrap`). Registry row exists as `planned` — extend its props (add maturity + author) and flip to `built`. |

### Organisms (`src/system-design/organisms/`)

| Component | Maps to | Notes |
|---|---|---|
| `NotesBrowser` **(client)** | `renderNoteResults()` + `.resultcount` + `.notes` | Owns filter state. Props: `notes: Note[]` (already public + sorted; dev drafts appended per D2), `topics: TopicCount[]`. Renders `FilterBar` → result-count line (`.resultcount`, the prototype's `"{n} notes in "topic" · {maturity} · incl. drafts"` label) → `filterNotes(...)` list of `NoteCard` → `EmptyState` when empty. Syncs active filters to the URL query (D3). |
| `EmptyState` | `.empty` | `planned` registry row. Props: `icon?` (default 🌵), `title`, `message`, `action?: ReactNode` (slot — the "Clear filters" `Button.ghost` here; `/topics/[tag]` reuses it with no action). Flip to `built`. |

> **No new data crosses the client boundary heavier than a card needs.** `NoteCard` reads `note.raw` only via `extractDek`; passing full `Note[]` to a client island would ship `note.body` (the compiled MDX string) to the browser. **Project to a card-summary server-side** — `{ slug, title, dek, topics, maturity, confidence, tended, draft }` — and have `NotesBrowser`/`NoteCard` consume that, OR keep `NoteCard` fed by a trimmed `Note` with `body`/`raw` stripped. Decide in D1; either way `body` must never reach the client.

### Page

`src/app/notes/page.tsx` — **server component**:
- `export const metadata` → `title: "Notes — Leonard"`, `description` (e.g. "Every public note in the garden — filter by maturity or topic.").
- Statically generated (no params). Fetch `getPublicNotes()`, sort newest-`tended`-first, project to the card-summary (D1). In dev only (D2), append `getAllNotes()` drafts.
- Render `<Container width="content">` → `PageHead` (crumb `garden / notes`, title "The whole garden", sub from the prototype) → `<NotesBrowser notes=… topics=… />`.
- `NotesBrowser` is a client island reading `useSearchParams` → wrap it in `<Suspense>` so the static route builds cleanly.

## 5. Decisions (confirm before build)

- **D1 — Filtering mechanism (recommended: static server render + client island, URL-synced).** Server-render all public notes into the initial HTML (SEO + no-JS fallback); a client `NotesBrowser` filters instantly from a server-projected card-summary array (never the full `Note`, so `body`/`raw` stay off the client). *Alternatives:* (a) pure `searchParams` server filtering — shareable but a navigation per click and makes the route dynamic; (b) DOM show/hide of server-rendered cards — minimal JS but awkward for the result-count/empty-state and the dev draft cards. **Recommend the client-island projection.** Confirm the projection shape (`slug, title, dek, topics, maturity, confidence, tended, draft`).
- **D2 — "Author view (show drafts)" on a public static site (recommended: dev-only).** PRD §4 forbids drafts on any public surface, and drafts are not even built into the public output. Render the author toggle **and** the draft cards only when `process.env.NODE_ENV !== "production"`, so the author keeps the prototype's affordance locally via `npm run dev` while the production build ships zero draft content. *Alternatives:* drop the toggle entirely in Phase 1 (view drafts via dev server only); or ship drafts behind the toggle (**rejected** — violates the draft rule / leaks unpublished content). **Recommend dev-only.** This requires `NoteCard` to gain a draft treatment (dashed border + "draft · hidden from public" badge, prototype `.note.draft`/`.draft-badge`) reachable only in the dev author view.
- **D3 — URL state / shareability (recommended: yes, query params).** Reflect active filters as `/notes?maturity=budding&topic=postgres`; read initial state from the URL on mount; back/forward works; default (no query) shows all. Keeps filtering shareable/bookmarkable without making the page dynamic. Confirm.
- **D4 — Single-select, both dimensions (recommended: match prototype).** One maturity (segmented) and one topic (chips toggle) at a time, as the prototype does. No multi-topic selection (YAGNI / not in the mockup). Confirm.
- **D5 — EmptyState as a reusable organism (recommended).** Build it general (icon + title + message + optional action slot) so `/topics/[tag]` reuses it later. The `/notes` instance carries the "Clear filters" ghost button that resets `listState`. Confirm.
- **D6 — Sort order (recommended: newest `tended` first).** Server pre-sorts; `filterNotes` preserves order (§3). Matches the prototype. Confirm.

## 6. Validation gates (definition of done)

1. **Content-layer test (`content-tester`, RED→GREEN):** `filterNotes` — maturity-only, topic-only, combined, no-match→`[]`, and sort-preservation. Plus component render tests for `FilterBar` (active states, onChange) and `EmptyState` (action slot) per PRD §7 "component tests".
2. `npx tsc --noEmit` clean (also runs via the edit hook).
3. Prettier + design-lint pass on every changed file (no raw hex outside `tokens/`); `npm run content` still strict-passes (no content-layer schema change expected).
4. `npm run build` succeeds; `/notes` is statically generated; **the production build output contains no draft slug or draft note text** (assert — D2). Internal links from cards resolve (dead-link count stays 0).
5. `nextjs-reviewer` pass on the diff — App Router (`"use client"` boundary, `<Suspense>` around `useSearchParams`, metadata), a11y (segmented control + chips are real buttons with pressed state; toggle is a labelled checkbox), prototype fidelity — CRITICAL/HIGH addressed before merge (separate lane; no self-approval).
6. Visual check vs prototype in **both** themes, at desktop and mobile (filter bar wraps; chips reflow): maturity switch, topic select, combined, result-count label, cactus empty state + Clear filters, URL query sync, and the dev-only author view (drafts appear with dashed styling).
7. `REGISTRY.md` updated: `FilterBar`, `EmptyState`, `NotesBrowser` flipped `planned → built`.
8. **Recorded evidence for Leonard (required, not optional):** `npm run dev`, open `/notes`, and **record a GIF** (claude-in-chrome `gif_creator`) demonstrating it runs — switching maturity, selecting/clearing a topic, the live result count, the empty state + Clear filters, the theme toggle (light **and** dark), the ≤560/520px mobile reflow, and the shareable URL query updating. Save with a meaningful name and **share the path/recording with Leonard**. Comes *after* the `nextjs-reviewer` pass (gate 5), does not replace it. (Memory: *always-manual-test-and-record*.)

## 7. Out of scope

`/topics`, `/topics/[tag]` (separate PRP — but `EmptyState` and the filter/count pieces are built general so they reuse them); the full SEO surface (OpenGraph images, `sitemap.xml`, RSS — later PRP); TOC scroll-spy and any `/notes/[slug]` change (already shipped); multi-topic selection; server-side search.

## 8. Task list (execution order)

1. **Filter logic** (`content-tester` + author): `src/content/filterNotes.ts` + tests (RED→GREEN); verify `npm run content` still strict-passes.
2. **EmptyState** (`ui-builder`): organism + `.empty` styles + action slot (+ registry row) + render test.
3. **FilterBar** (`ui-builder`, client): `.seg` + `.chip` + `.authortoggle` controls, controlled props (+ extend registry row) + render test.
4. **NoteCard draft treatment** (`ui-builder`, D2): dashed `.note.draft` + `.draft-badge`, reachable only via dev author view.
5. **NotesBrowser** (`ui-builder`, client): compose FilterBar + result-count + NoteCard list + EmptyState; URL query sync (D3); dev draft append (D2).
6. **Page** (`ui-builder`): `app/notes/page.tsx` — metadata, server fetch + sort + projection, `PageHead`, `<Suspense><NotesBrowser/></Suspense>`.
7. **Gates §6:** typecheck → `npm run content` → `next build` + no-draft-in-public assert → `nextjs-reviewer` → visual check (both themes, both widths) → update `REGISTRY.md`.
8. **Record evidence (gate §6.8):** `npm run dev`, drive `/notes`, record the GIF, save with a meaningful name, and **send Leonard the recording** before calling the work done.
9. Branch `feat/notes-list` off `main`; Conventional Commits; `/pr` (no AI attribution per `git-flow`).

## 9. Agent orchestration graph

Agents from `.claude/agents/`. CLAUDE.md rule: authoring and review are **separate lanes** — authors never approve their own work; `nextjs-reviewer` is read-only and runs as a distinct pass.

| Agent | Role | Lane | When |
|---|---|---|---|
| `content-tester` | Tests for `filterNotes` + FilterBar/EmptyState render (RED→GREEN) | author/test | Phase A (paired) |
| `ui-builder` | `filterNotes`, EmptyState, FilterBar, NoteCard draft, NotesBrowser, the page | author | Phases A–C, + fixes |
| `nextjs-reviewer` | Reviews the TS/Next diff — client boundary, `<Suspense>`, a11y, prototype fidelity (read-only) | review | after Phase C |
| `/verify-build` (command) | `content` + `tsc` + `next build` + no-draft-in-public assert | gate | after Phase C |

**Dependency flow** (layers import only from below):

```
Phase A  filterNotes (pure)  ◀──RED/GREEN──▶  content-tester: filter + render tests   (PARALLEL pair)
                     │  (logic green)
Phase B  ui-builder:  EmptyState · FilterBar · NoteCard draft treatment   (independent siblings)
                     │
Phase C  ui-builder:  NotesBrowser (client, URL sync) → app/notes/page.tsx (server + Suspense)
                     │  (code complete)
        ┌─────────────┴─────────────┐
        ▼ gate (parallel)           ▼ review lane
   /verify-build                nextjs-reviewer
        └─────────────┬─────────────┘
                      ▼
            fixes (ui-builder) ⇄ re-review  until clean + approved
                      ▼
   ui-builder: npm run dev → drive /notes → record GIF
   (light+dark · desktop+mobile · maturity+topic · empty state · URL sync)
            → SEND LEONARD THE RECORDING  (gate §6.8, required)
                      ▼
          update REGISTRY.md → branch feat/notes-list → /pr
```

**Parallelism:** two points — (1) Phase A logic ↔ its tests; (2) after Phase C, `/verify-build` (mechanical) and `nextjs-reviewer` (judgment) run concurrently. Phase B's three pieces are independent but small, so one focused `ui-builder` pass beats fanning out.

---
**Review checkpoint:** D1–D6 stand as recommended. The two that most change the shape are **D1** (client-island filtering + card projection) and **D2** (author view = dev-only, drafts never ship to public). Give the go-ahead (or adjust any decision) and implementation proceeds from Phase A — no code until then.
