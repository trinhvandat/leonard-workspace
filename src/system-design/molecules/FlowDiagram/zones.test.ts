import { describe, expect, it } from "vitest";
import { groupZones } from "./zones";

describe("groupZones", () => {
  it("merges consecutive steps that share a zone", () => {
    expect(groupZones([{ zone: "CI" }, { zone: "CI" }, { zone: "VPS" }])).toEqual([
      { label: "CI", start: 0, end: 1 },
      { label: "VPS", start: 2, end: 2 },
    ]);
  });

  it("starts a new span when a label comes back after a gap", () => {
    expect(groupZones([{ zone: "A" }, {}, { zone: "A" }])).toEqual([
      { label: "A", start: 0, end: 0 },
      { label: "A", start: 2, end: 2 },
    ]);
  });

  it("returns no spans when no step has a zone", () => {
    expect(groupZones([{}, {}])).toEqual([]);
  });
});
