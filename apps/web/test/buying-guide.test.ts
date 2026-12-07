import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import page from "../src/content/pages/game-robots.guide.json";
import { buyingGuideSchema } from "../src/page-system/buying-guide";
import { breadcrumbsFor } from "../src/lib/routing";
import { classifyHref, outboundAttrs } from "../src/lib/outbound";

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

  it("preserves the four owner-supplied affiliate destinations on their exact picks", () => {
    const links = Object.fromEntries(guide.picks.map(p => [
      p.id, p.sources.filter(link => classifyHref(link.href) === "affiliate").map(link => link.href),
    ]));
    expect(links).toEqual({
      "senserobot-vega": ["https://link.amazon/B06xh6vAy"],
      "chessnut-move": [],
      "senserobot-chess-lite": ["https://link.amazon/B01pF4XYa"],
      "dgt-centaur": ["https://link.amazon/B0h9dEqib"],
      "gochess-mini": ["https://link.amazon/B0e3vBMCF"],
    });
    for (const href of Object.values(links).flat()) {
      expect(outboundAttrs(href)).toMatchObject({ target: "_blank", rel: "sponsored nofollow noopener" });
    }
    expect(guide.picks.find((p) => p.id === "senserobot-chess-lite")?.review)
      .toBe("/robots/educational-coding-robots/senserobot-chess-lite/");
  });
});
