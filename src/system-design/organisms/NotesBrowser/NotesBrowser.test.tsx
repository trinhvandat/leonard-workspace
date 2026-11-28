import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NotesBrowser } from "./NotesBrowser";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

const topics = [
  { topic: "architecture", count: 2 },
  { topic: "postgres", count: 1 },
];

const notes = [
  {
    slug: "alpha",
    title: "Alpha",
    topics: ["architecture"],
    maturity: "evergreen" as const,
    confidence: "high" as const,
    tended: "2026-11-20T00:00:00.000Z",
    draft: false,
    dek: "Alpha's dek.",
  },
  {
    slug: "beta",
    title: "Beta",
    topics: ["postgres"],
    maturity: "seedling" as const,
    confidence: "low" as const,
    tended: "2026-11-10T00:00:00.000Z",
    draft: false,
    dek: "Beta's dek.",
  },
  {
    slug: "draft-note",
    title: "A draft note",
    topics: ["architecture"],
    maturity: "budding" as const,
    confidence: "medium" as const,
    tended: "2026-11-25T00:00:00.000Z",
    draft: true,
    dek: "Still compost.",
  },
];

describe("NotesBrowser", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/notes");
    replace.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders every non-draft note and a result count when unfiltered", () => {
    render(<NotesBrowser notes={notes} topics={topics} />);

    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Beta" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "A draft note" })).not.toBeInTheDocument();
    expect(screen.getByText(/2 notes/)).toBeInTheDocument();
  });

  it("filters by maturity and updates the URL query", () => {
    render(<NotesBrowser notes={notes} topics={topics} />);

    fireEvent.click(screen.getByRole("button", { name: /^evergreen$/ }));

    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Beta" })).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledWith("/notes?maturity=evergreen", { scroll: false });
  });

  it("filters by topic and shows the cactus empty state when nothing matches", () => {
    render(<NotesBrowser notes={notes} topics={topics} />);

    fireEvent.click(screen.getByRole("button", { name: /architecture/ }));
    fireEvent.click(screen.getByRole("button", { name: /^evergreen$/ }));
    // alpha matches both; now force a no-match combination.
    fireEvent.click(screen.getByRole("button", { name: /seedling/ }));

    expect(screen.getByText("Nothing growing here yet")).toBeInTheDocument();
  });

  it("clears filters via the empty-state action", () => {
    render(<NotesBrowser notes={notes} topics={topics} />);

    fireEvent.click(screen.getByRole("button", { name: /seedling/ }));
    fireEvent.click(screen.getByRole("button", { name: /architecture/ }));
    expect(screen.getByText("Nothing growing here yet")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getByRole("heading", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Beta" })).toBeInTheDocument();
    expect(replace).toHaveBeenLastCalledWith("/notes", { scroll: false });
  });

  it("reads the initial filter from the URL query on mount", () => {
    window.history.replaceState(null, "", "/notes?maturity=seedling");
    render(<NotesBrowser notes={notes} topics={topics} />);

    expect(screen.getByRole("heading", { name: "Beta" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Alpha" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /seedling/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("hides the author toggle and draft notes in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    render(<NotesBrowser notes={notes} topics={topics} />);

    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "A draft note" })).not.toBeInTheDocument();
  });

  it("reveals draft notes outside production once author view is checked", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<NotesBrowser notes={notes} topics={topics} />);

    fireEvent.click(screen.getByRole("checkbox", { name: /author view/i }));

    expect(screen.getByRole("heading", { name: "A draft note" })).toBeInTheDocument();
    expect(screen.getByText(/incl\. drafts/)).toBeInTheDocument();
  });
});
