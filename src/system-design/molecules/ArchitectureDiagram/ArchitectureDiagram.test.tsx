import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArchBox, ArchGroup, ArchNode, ArchitectureDiagram } from "./ArchitectureDiagram";

function Example({ animate }: { animate?: boolean }) {
  return (
    <ArchitectureDiagram title="the big picture" caption="One request." animate={animate}>
      <ArchNode label="browser" />
      <ArchNode label="Cloudflare" sub="DNS · HTTPS" />
      <ArchBox label="VPS">
        <ArchNode label="Caddy" tone="highlight" />
        <ArchGroup>
          <ArchNode label="leonard-garden" tone="accent" />
          <ArchNode label="next service" idle />
        </ArchGroup>
      </ArchBox>
    </ArchitectureDiagram>
  );
}

/** Render tests for `ArchitectureDiagram` (REGISTRY: molecules/ArchitectureDiagram). */
describe("ArchitectureDiagram", () => {
  it("renders the map as nested lists, with the box as a named list", () => {
    render(<Example />);

    const vps = screen.getByRole("list", { name: "VPS" });
    expect(within(vps).getByText("Caddy")).toBeInTheDocument();
    expect(within(vps).getByText("leonard-garden")).toBeInTheDocument();
    expect(screen.getByText("DNS · HTTPS")).toBeInTheDocument();
  });

  it("numbers the request path in document order, skipping idle items", () => {
    render(<Example />);

    const step = (text: string) =>
      (screen.getByText(text).closest("li") as HTMLElement).style.getPropertyValue("--i");
    expect(step("browser")).toBe("0");
    expect(step("Cloudflare")).toBe("1");
    expect(
      (
        screen.getByRole("list", { name: "VPS" }).closest("li") as HTMLElement
      ).style.getPropertyValue("--i"),
    ).toBe("2");
    expect(step("Caddy")).toBe("3");
    expect(step("leonard-garden")).toBe("4");
    expect(step("next service")).toBe("");
  });

  it("lights the arrow into a fan-out with its first member on the path", () => {
    render(<Example />);

    const group = screen.getByText("leonard-garden").closest("ol")?.closest("li") as HTMLElement;
    expect(group.style.getPropertyValue("--i")).toBe("4");
  });

  it("tags cards with their tone, defaulting to neutral", () => {
    render(<Example />);

    expect(screen.getByText("Caddy").parentElement).toHaveAttribute("data-tone", "highlight");
    expect(screen.getByText("browser").parentElement).toHaveAttribute("data-tone", "neutral");
  });

  it("wraps itself in a Figure", () => {
    render(<Example />);

    const figure = screen.getByRole("figure");
    expect(figure).toHaveTextContent("the big picture");
    expect(figure.querySelector("figcaption")).toHaveTextContent("One request.");
  });

  it("only animates when asked and there is a path to walk", () => {
    const { container, rerender } = render(<Example animate={false} />);
    const still = (container.querySelector("figure > div > div") as HTMLElement).className;

    rerender(<Example />);
    expect((container.querySelector("figure > div > div") as HTMLElement).className).not.toBe(
      still,
    );

    rerender(
      <ArchitectureDiagram>
        <ArchNode label="alone" />
      </ArchitectureDiagram>,
    );
    expect((container.querySelector("figure > div > div") as HTMLElement).className).toBe(still);
  });
});
