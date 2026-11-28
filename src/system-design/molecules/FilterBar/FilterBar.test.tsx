import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterBar } from "./FilterBar";

const topics = [
  { topic: "architecture", count: 3 },
  { topic: "postgres", count: 1 },
];

describe("FilterBar", () => {
  it("renders the maturity segmented control with the active option pressed", () => {
    render(
      <FilterBar value={{ maturity: "budding", topic: null }} topics={topics} onChange={vi.fn()} />,
    );

    expect(screen.getByRole("button", { name: /^budding$/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "all" })).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onChange with the new maturity when a segment is clicked", () => {
    const onChange = vi.fn();
    render(
      <FilterBar value={{ maturity: "all", topic: null }} topics={topics} onChange={onChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^evergreen$/ }));

    expect(onChange).toHaveBeenCalledWith({ maturity: "evergreen", topic: null });
  });

  it("single-selects a topic chip and toggles it off on second click", () => {
    const onChange = vi.fn();
    render(
      <FilterBar value={{ maturity: "all", topic: null }} topics={topics} onChange={onChange} />,
    );

    const chip = screen.getByRole("button", { name: /architecture/ });
    fireEvent.click(chip);
    expect(onChange).toHaveBeenCalledWith({ maturity: "all", topic: "architecture" });
  });

  it("deselects the active topic chip when clicked again", () => {
    const onChange = vi.fn();
    render(
      <FilterBar
        value={{ maturity: "all", topic: "architecture" }}
        topics={topics}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /architecture/ }));
    expect(onChange).toHaveBeenCalledWith({ maturity: "all", topic: null });
  });

  it("hides the author toggle by default (D2 — dev-only)", () => {
    render(
      <FilterBar value={{ maturity: "all", topic: null }} topics={topics} onChange={vi.fn()} />,
    );
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("renders a labelled author-view checkbox when showAuthorToggle is true", () => {
    const onAuthorChange = vi.fn();
    render(
      <FilterBar
        value={{ maturity: "all", topic: null }}
        topics={topics}
        onChange={vi.fn()}
        showAuthorToggle
        author={false}
        onAuthorChange={onAuthorChange}
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: /author view/i });
    fireEvent.click(checkbox);
    expect(onAuthorChange).toHaveBeenCalledWith(true);
  });
});
