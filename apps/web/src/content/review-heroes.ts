/** Visible editorial artwork only. The existing schema and social image
 * remain attached to the review data. Photo subjects come from the verified
 * manufacturer's gallery; the pattern and backdrop are editorial. */
export interface ReviewHeroArt {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const art = (slug: string, alt: string): ReviewHeroArt => ({
  src: `/media/review-heroes/${slug}.jpg`,
  alt,
  width: 900,
  height: 650,
});

const HEROES: Record<string, ReviewHeroArt> = {
  loona: art("loona", "White Loona Petbot with its amber display lit, against a pale mint backdrop"),
  "living-ai-emo": art("living-ai-emo", "Black Living.AI EMO on its skateboard-style charger, against a lilac backdrop"),
  eilik: art("eilik", "Standard blue Eilik with a raised arm and lit cyan face, against a peach backdrop"),
};

export function reviewHeroFor(slug: string): ReviewHeroArt | undefined {
  return Object.hasOwn(HEROES, slug) ? HEROES[slug] : undefined;
}
