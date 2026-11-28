import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopicCard } from "./TopicCard";

/**
 * Render test for the `TopicCard` molecule (docs/plans/topics.md §6 gate 1 /
 * PRD §7). Pure presentational props, so no content-layer fixture is needed.
 */
describe("TopicCard", () => {
  it("renders the tag, count, most-ripe preview, and links to /topics/[tag]", () => {
    render(
      <TopicCard
        topic="microservices"
        count={3}
        representativeTitle="Monolith → microservices: the patterns that held up"
      />,
    );

    expect(screen.getByRole("heading", { name: "microservices" })).toBeInTheDocument();
    expect(screen.getByText("#microservices")).toBeInTheDocument();
    expect(screen.getByText("3 notes")).toBeInTheDocument();
    expect(
      screen.getByText("Monolith → microservices: the patterns that held up"),
    ).toBeInTheDocument();

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/topics/microservices");
  });

  it("uses the singular 'note' for a count of 1", () => {
    render(<TopicCard topic="kotlin" count={1} representativeTitle="Only note" />);
    expect(screen.getByText("1 note")).toBeInTheDocument();
  });
});
