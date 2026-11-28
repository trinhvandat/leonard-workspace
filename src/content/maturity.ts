/**
 * Pure note-taxonomy enums + types — the single source of truth for maturity
 * and confidence values, with NO Velite dependency.
 *
 * `schema.ts` re-exports these for frontmatter validation (where Velite's `s`
 * builders need them), but keeping the bare constants here means a client
 * component or a content-layer filter can import `MATURITIES` / `Maturity`
 * without transitively pulling Velite — and therefore esbuild — into the
 * browser bundle or a jsdom test. (esbuild's `TextEncoder` invariant breaks
 * under jsdom, which otherwise fails any component test whose module graph
 * reaches `velite`.)
 */

export const MATURITIES = ["seedling", "budding", "evergreen"] as const;
export type Maturity = (typeof MATURITIES)[number];

export const CONFIDENCES = ["low", "medium", "high"] as const;
export type Confidence = (typeof CONFIDENCES)[number];
