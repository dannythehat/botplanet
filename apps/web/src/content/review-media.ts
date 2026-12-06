/** Media-only improvements. One verified record per exact model; URLs, offers,
 * headings, copy and structured data remain in the existing review system. */
import verified from "./review-media.json";
import chessGuide from "./pages/game-robots.guide.json";

export interface ReviewMedia {
  gallery: { src: string; alt: string }[];
  video?: { id: string; title: string; channel?: string; vertical?: boolean };
}

const alongsideChess = chessGuide.picks.find((p) => p.id === "senserobot-chess-lite");
const MEDIA: Record<string, ReviewMedia> = {
  ...verified,
  ...(alongsideChess?.gallery ? {
    "senserobot-chess-lite": {
      gallery: alongsideChess.gallery,
      video: { ...alongsideChess.video, channel: "SenseRobot" },
    },
  } : {}),
};

export function reviewMediaFor(slug: string): ReviewMedia | undefined {
  return Object.hasOwn(MEDIA, slug) ? MEDIA[slug] : undefined;
}
