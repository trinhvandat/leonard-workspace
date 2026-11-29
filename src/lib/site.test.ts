import { afterEach, describe, expect, it, vi } from "vitest";
import { absolute, siteUrl } from "./site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("siteUrl", () => {
  it("prefers NEXT_PUBLIC_SITE_URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://garden.example");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "proj.vercel.app");
    expect(siteUrl()).toBe("https://garden.example");
  });

  it("strips a trailing slash from the configured URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://garden.example/");
    expect(siteUrl()).toBe("https://garden.example");
  });

  it("falls back to the Vercel production URL (https-prefixed)", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "proj.vercel.app");
    expect(siteUrl()).toBe("https://proj.vercel.app");
  });

  it("falls back to localhost when nothing is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect(siteUrl()).toBe("http://localhost:3000");
  });
});

describe("absolute", () => {
  it("joins a path onto the base with no double slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://garden.example");
    expect(absolute("/notes")).toBe("https://garden.example/notes");
    expect(absolute("notes")).toBe("https://garden.example/notes");
  });

  it("returns base + / for the root path", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://garden.example");
    expect(absolute("/")).toBe("https://garden.example/");
    expect(absolute()).toBe("https://garden.example/");
  });
});
