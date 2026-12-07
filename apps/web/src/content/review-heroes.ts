/** Visible editorial artwork only. The existing schema and social image
 * remain attached to the review data. Photo subjects come from the verified
 * manufacturer's gallery or an exact-model retailer listing; the backdrop is editorial. */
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
  "dolphin-nautilus-cc-plus": art("dolphin-nautilus-cc-plus", "The blue and black Dolphin Nautilus CC Plus Wi-Fi against a pool-tile backdrop"),
  "betta-se-plus": art("betta-se-plus", "The Betta SE Plus solar skimmer from the front against a blue pool backdrop"),
  "miko-3": art("miko-3", "Martian Red Miko 3 on a lilac backdrop"),
  "joy-for-all-companion-pets": art("joy-for-all-companion-pets", "Silver Joy For All Companion Pet Cat with white paws on a sage backdrop"),

  moflin: art("moflin", "Silver Casio Moflin on a warm cream backdrop"),
  ropet: art("ropet", "White Ropet KAMOMO with blue eyes on a soft lilac backdrop"),

  "ozobot-evo": art("ozobot-evo", "Ozobot Evo Entry Kit and its activity materials against a mint drafting pattern"),
  "senserobot-chess-lite": art("senserobot-chess-lite", "SenseRobot Chess Lite robotic arm with the boards for chess and international draughts"),

  "sphero-indi": art("sphero-indi", "Blue Sphero indi with the At-Home Learning Kit’s colour cards and activities"),
  "botley-the-coding-robot": art("botley-the-coding-robot", "Blue Botley 2.0 beside the handheld programmer, on a warm backdrop"),
  "makeblock-mbot": art("makeblock-mbot", "Original blue Makeblock mBot with its mCore board and two wheels on a pale drafting grid"),

  "sphero-bolt": art("sphero-bolt", "Original clear Sphero BOLT with its 8 by 8 LED matrix visible, against a blue drafting grid"),
  "sphero-mini": art("sphero-mini", "Blue and white Sphero Mini on a mint backdrop"),
  "code-and-go-robot-mouse": art("code-and-go-robot-mouse", "Purple Jack Code & Go Robot Mouse beside its green direction cards, against a warm patterned backdrop"),

  loona: art("loona", "White Loona Petbot with its amber display lit, against a pale mint backdrop"),
  "living-ai-emo": art("living-ai-emo", "Black Living.AI EMO on its skateboard-style charger, against a lilac backdrop"),
  eilik: art("eilik", "Standard blue Eilik with a raised arm and lit cyan face, against a peach backdrop"),
};

export function reviewHeroFor(slug: string): ReviewHeroArt | undefined {
  return Object.hasOwn(HEROES, slug) ? HEROES[slug] : undefined;
}
