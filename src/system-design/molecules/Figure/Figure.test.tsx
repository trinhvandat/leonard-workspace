import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Figure } from "./Figure";

/** Render tests for `Figure` (REGISTRY: molecules/Figure). */
describe("Figure", () => {
  it("renders a figure with its label, body and caption", () => {
    render(
      <Figure title="push → live" caption="Every merge ships.">
        <p>diagram</p>
      </Figure>,
    );

    const figure = screen.getByRole("figure");
    expect(figure).toHaveTextContent("push → live");
    expect(figure.querySelector("figcaption")).toHaveTextContent("Every merge ships.");
    expect(screen.getByText("diagram")).toBeInTheDocument();
  });

  it("never renders the label as a heading, so it stays out of the TOC", () => {
    render(
      <Figure title="push → live">
        <p>diagram</p>
      </Figure>,
    );

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("omits the label and caption when not given", () => {
    const { container } = render(
      <Figure>
        <p>diagram</p>
      </Figure>,
    );

    expect(container.querySelector("figcaption")).toBeNull();
    expect(container.querySelector("figure")?.children).toHaveLength(1);
  });
});
