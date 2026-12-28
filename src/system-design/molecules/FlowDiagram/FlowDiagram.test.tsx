import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FlowDiagram } from "./FlowDiagram";

const steps = [
  { label: "verify", sub: "npm run verify", zone: "GitHub Actions" },
  { label: "build image", zone: "GitHub Actions", muted: true },
  { label: "live", zone: "VPS", tone: "accent" as const },
];

/** Render tests for `FlowDiagram` (REGISTRY: molecules/FlowDiagram). */
describe("FlowDiagram", () => {
  it("renders the steps as an ordered list, in order", () => {
    render(<FlowDiagram steps={steps} />);

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "verifynpm run verify (GitHub Actions)",
      "build image (GitHub Actions) (skipped)",
      "live (VPS)",
    ]);
  });

  it("tags each node with its tone, defaulting to neutral", () => {
    render(<FlowDiagram steps={steps} />);

    const [first, , last] = screen.getAllByRole("listitem");
    expect(first).toHaveAttribute("data-tone", "neutral");
    expect(last).toHaveAttribute("data-tone", "accent");
  });

  it("draws one zone box per run of steps, hidden from assistive tech", () => {
    const { container } = render(<FlowDiagram steps={steps} />);

    const zoneLayer = container.querySelector('[aria-hidden="true"]');
    expect(zoneLayer?.children).toHaveLength(2);
    expect(zoneLayer).toHaveTextContent("GitHub Actions");
    expect(zoneLayer).toHaveTextContent("VPS");
  });

  it("wraps itself in a Figure with the given caption", () => {
    render(<FlowDiagram steps={steps} title="push → live" caption="Every merge ships." />);

    const figure = screen.getByRole("figure");
    expect(figure).toHaveTextContent("push → live");
    expect(figure.querySelector("figcaption")).toHaveTextContent("Every merge ships.");
  });

  it("stays still when animate is off or there is only one step", () => {
    const { rerender } = render(<FlowDiagram steps={steps} animate={false} />);
    const still = screen.getByRole("list").className;

    rerender(<FlowDiagram steps={[{ label: "alone" }]} />);
    expect(screen.getByRole("list").className).toBe(still);

    rerender(<FlowDiagram steps={steps} />);
    expect(screen.getByRole("list").className).not.toBe(still);
  });
});
