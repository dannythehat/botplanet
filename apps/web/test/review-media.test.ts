import { describe, expect, it } from "vitest";
import media from "../src/content/review-media.json";
import { reviewFor } from "../src/content/reviews";
import { reviewMediaFor } from "../src/content/review-media";
import { NEW_ROBOT_REVIEWS } from "../src/content/new-robot-reviews";

describe("review media registry", () => {
  it.each(Object.keys(media))("keeps verified media next to the exact existing review: %s", (slug) => {
    expect(reviewFor(slug) ?? NEW_ROBOT_REVIEWS.find((r) => r.slug === slug)).toBeTruthy();
    const media = reviewMediaFor(slug)!;
    expect(media.gallery.length).toBeGreaterThanOrEqual(3);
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

  it("reuses the verified Chess Lite media and does not invent media for an unknown model", () => {
    expect(reviewMediaFor("senserobot-chess-lite")?.video?.id).toBe("m8lV_11zEH4");
    expect(reviewMediaFor("senserobot-chess-lite")?.gallery).toHaveLength(4);
    expect(reviewMediaFor("unknown-robot")).toBeUndefined();
  });
});
