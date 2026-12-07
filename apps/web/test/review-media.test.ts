import { describe, expect, it } from "vitest";
import media from "../src/content/review-media.json";
import dogGuideMedia from "../src/content/pages/robot-dog-toys.media.json";
import { reviewFor } from "../src/content/reviews";
import { reviewMediaFor } from "../src/content/review-media";
import { NEW_ROBOT_REVIEWS } from "../src/content/new-robot-reviews";

describe("review media registry", () => {
  it.each(Object.keys(media))("keeps verified media next to the exact existing review: %s", (slug) => {
    expect(reviewFor(slug) ?? NEW_ROBOT_REVIEWS.find((r) => r.slug === slug)).toBeTruthy();
    const media = reviewMediaFor(slug)!;
    // The remaining Petoi photos show a different build or servo configuration.
    expect(media.gallery.length).toBeGreaterThanOrEqual(slug === "petoi-bittle-x-v2" ? 2 : 3);
    expect(new Set(media.gallery.map((x) => x.src)).size).toBe(media.gallery.length);
    for (const photo of media.gallery) {
      expect(photo.src).toMatch(/^https:\/\//);
      expect(photo.alt.length).toBeGreaterThan(12);
    }
    if (media.video) {
      expect(media.video.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(media.video.channel).toBeTruthy();
    }
  });

  it("keeps guide-only dog media distinct from the existing Companion Pet Cat review", () => {
    const cat = reviewMediaFor("joy-for-all-companion-pets");
    expect(cat?.gallery[0].alt).toContain("Cat");
    expect(cat?.video?.id).not.toBe(dogGuideMedia.joy.video?.id);
    expect(cat?.video?.id).toBe("xHSlqO0F17s");
    expect(Object.keys(dogGuideMedia).sort()).toEqual(["joy", "puppypi"]);
    for (const media of Object.values(dogGuideMedia)) {
      expect(media.gallery).toHaveLength(3);
      expect(new Set(media.gallery.map((photo) => photo.src)).size).toBe(3);
      expect(media.gallery.every((photo) => photo.src.startsWith("https://") && photo.alt.length > 12)).toBe(true);
      expect(media.video.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }
  });

  it("reuses the verified Chess Lite media and does not invent media for an unknown model", () => {
    expect(reviewMediaFor("senserobot-chess-lite")?.video?.id).toBe("m8lV_11zEH4");
    expect(reviewMediaFor("senserobot-chess-lite")?.gallery).toHaveLength(4);
    expect(reviewMediaFor("unknown-robot")).toBeUndefined();
  });
});
