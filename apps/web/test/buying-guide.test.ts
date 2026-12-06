import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import page from "../src/content/pages/game-robots.guide.json";
import { buyingGuideSchema } from "../src/page-system/buying-guide";
import { breadcrumbsFor } from "../src/lib/routing";

const guide = buyingGuideSchema.parse(page);

describe("game robots guide", () => {
  it("uses the established category URL and breadcrumb", () => {
    expect(guide.path).toBe("/robots/game-robots/");
    expect(breadcrumbsFor(guide.path).at(-1)?.path).toBe(guide.path);
  });

  it("distinguishes automatic models from LED-only boards", () => {
    expect(guide.picks.filter((p) => p.moves.startsWith("Yes"))).toHaveLength(3);
    expect(guide.picks.filter((p) => p.moves.startsWith("No"))).toHaveLength(2);
    expect(guide.picks.find((p) => p.id === "senserobot-chess-lite")?.game).toContain("10×10");
    expect(guide.picks.find((p) => p.id === "gochess-mini")?.moves).toContain("No");
  });

  it("ships both editorial hero crops and an identified image per board", () => {
    for (const image of [guide.hero.src, guide.hero.mobile]) {
      expect(existsSync("apps/web/public" + image)).toBe(true);
    }
    for (const p of guide.picks) {
      expect(p.image?.alt).toBeTruthy();
      if (p.image?.src.startsWith("/")) expect(existsSync("apps/web/public" + p.image.src)).toBe(true);
    }
  });

  it("has several distinct product photos and a distinct YouTube demo per board", () => {
    const videoIds = new Set(guide.picks.map((p) => p.video?.id));
    expect(videoIds.has(undefined)).toBe(false);
    expect(videoIds.size).toBe(guide.picks.length);
    for (const product of guide.picks) {
      expect(product.gallery?.length).toBeGreaterThanOrEqual(3);
      expect(new Set(product.gallery?.map((photo) => photo.src)).size).toBe(product.gallery?.length);
      for (const photo of product.gallery ?? []) {
        expect(photo.src).toMatch(/^https:\/\//);
        expect(photo.alt.length).toBeGreaterThan(12);
      }
    }
  });

  it("keeps all new Amazon links untagged until the owner supplies the exact links", () => {
    const amazon = guide.picks.flatMap((p) => p.sources).map((l) => new URL(l.href))
      .filter((u) => u.hostname === "www.amazon.com");
    expect(amazon).toHaveLength(3);
    for (const u of amazon) {
      expect(u.pathname).toMatch(/^\/dp\/[A-Z0-9]{10}$/);
      expect(u.search).toBe("");
    }
    expect(guide.picks.find((p) => p.id === "senserobot-chess-lite")?.review)
      .toBe("/robots/educational-coding-robots/senserobot-chess-lite/");
  });
});
