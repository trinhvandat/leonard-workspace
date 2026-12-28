import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CompareStacks } from "./CompareStacks";

const columns = [
  {
    title: "Before",
    layers: [
      { label: "the app", tone: "accent" as const },
      { label: "PM2", sub: "systemd unit", tone: "attention" as const },
      { label: "Ubuntu", muted: true },
    ],
    note: "Five things to babysit.",
  },
  { title: "After", layers: [{ label: "garden container" }, { label: "Docker" }] },
];

/** Render tests for `CompareStacks` (REGISTRY: molecules/CompareStacks). */
describe("CompareStacks", () => {
  it("renders one labelled region per column with its layers top-first", () => {
    render(<CompareStacks columns={columns} />);

    const before = screen.getByRole("region", { name: "Before" });
    const layers = within(before).getAllByRole("listitem");
    expect(layers.map((layer) => layer.textContent)).toEqual([
      "the app",
      "PM2systemd unit",
      "Ubuntu",
    ]);
    expect(before).toHaveTextContent("Five things to babysit.");
    expect(screen.getByRole("region", { name: "After" })).toBeInTheDocument();
  });

  it("tags layers with their tone, defaulting to neutral", () => {
    render(<CompareStacks columns={columns} />);

    const [app, pm2, os] = within(screen.getByRole("region", { name: "Before" })).getAllByRole(
      "listitem",
    );
    expect(app).toHaveAttribute("data-tone", "accent");
    expect(pm2).toHaveAttribute("data-tone", "attention");
    expect(os).toHaveAttribute("data-tone", "neutral");
  });

  it("wraps itself in a Figure", () => {
    render(
      <CompareStacks columns={columns} title="what lives on the VPS" caption="Less to own." />,
    );

    const figure = screen.getByRole("figure");
    expect(figure).toHaveTextContent("what lives on the VPS");
    expect(figure.querySelector("figcaption")).toHaveTextContent("Less to own.");
  });
});
