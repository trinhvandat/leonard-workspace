import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders the icon, title, and message", () => {
    render(<EmptyState title="No notes yet" message="Try a different filter." />);

    expect(screen.getByText("🌵")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "No notes yet" })).toBeInTheDocument();
    expect(screen.getByText("Try a different filter.")).toBeInTheDocument();
  });

  it("supports a custom icon", () => {
    render(<EmptyState icon="🔍" title="No results" message="Nothing matched." />);
    expect(screen.getByText("🔍")).toBeInTheDocument();
  });

  it("renders the action slot when provided", () => {
    render(
      <EmptyState
        title="No notes yet"
        message="Try a different filter."
        action={<button type="button">Clear filters</button>}
      />,
    );

    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("omits the action slot when not provided", () => {
    render(<EmptyState title="No notes yet" message="Try a different filter." />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
