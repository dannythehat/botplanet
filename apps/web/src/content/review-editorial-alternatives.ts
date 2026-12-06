/** Alternatives named in the review header should solve a specific need.
 * A missing entry leaves the existing suitability card unchanged. */
export interface EditorialAlternative {
  name: string;
  href: string;
  reason: string;
}

const loona = (reason: string): EditorialAlternative => ({
  name: "Loona", href: "/robots/companion-robots/loona/", reason,
});
const eilik = (reason: string): EditorialAlternative => ({
  name: "Eilik", href: "/robots/companion-robots/eilik/", reason,
});
const emo = (reason: string): EditorialAlternative => ({
  name: "Living.AI EMO", href: "/robots/companion-robots/living-ai-emo/", reason,
});

const ALTERNATIVES: Record<string, readonly EditorialAlternative[]> = {
  "living-ai-emo": [
    eilik("for a simpler desk companion that reacts to touch."),
    loona("for a robot pet that follows you around the room."),
  ],
  eilik: [
    emo("for a desk robot that responds to voice commands."),
    loona("for a robot pet that moves around and follows you."),
  ],
  loona: [
    eilik("for a simpler, touch-responsive companion that stays on your desk."),
    emo("for voice control in a smaller robot designed for a desk."),
  ],
};

export function editorialAlternativesFor(slug: string): readonly EditorialAlternative[] {
  return Object.hasOwn(ALTERNATIVES, slug) ? ALTERNATIVES[slug] : [];
}
