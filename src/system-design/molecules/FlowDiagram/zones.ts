export interface ZoneSpan {
  label: string;
  /** Index of the first step in the zone. */
  start: number;
  /** Index of the last step in the zone (inclusive). */
  end: number;
}

/**
 * Collapses each run of consecutive steps that share a `zone` label into one
 * span. A label that reappears after a gap starts a new span; steps without a
 * zone belong to none.
 */
export function groupZones(steps: ReadonlyArray<{ zone?: string }>): ZoneSpan[] {
  const spans: ZoneSpan[] = [];
  steps.forEach((step, index) => {
    const last = spans.at(-1);
    if (!step.zone) return;
    if (last && last.label === step.zone && last.end === index - 1) {
      last.end = index;
    } else {
      spans.push({ label: step.zone, start: index, end: index });
    }
  });
  return spans;
}
