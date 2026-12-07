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
  "dolphin-nautilus-cc-plus": [
    { name: "WYBOT C1", href: "/robots/robotic-pool-cleaners/wybot-c1/", reason: "for cordless floor, wall and waterline cleaning." },
    { name: "Bublue Bubot 800P", href: "/robots/robotic-pool-cleaners/bublue-bubot-800p/", reason: "if you want a corded cleaner that includes the waterline." },
  ],
  "betta-se-plus": [
    { name: "Dolphin Nautilus CC Plus Wi-Fi", href: "/robots/robotic-pool-cleaners/dolphin-nautilus-cc-plus/", reason: "for corded floor and wall cleaning." },
    { name: "Aiper EcoSurfer S2", href: "/robots/robotic-pool-cleaners/aiper-ecosurfer-s2/", reason: "to compare another solar skimmer with app controls." },
  ],
  "miko-3": [
    { name: "Sphero indi", href: "/robots/educational-coding-robots/sphero-indi/", reason: "for screen-free coding with colour cards." },
    { name: "Makeblock mBot", href: "/robots/educational-coding-robots/makeblock-mbot/", reason: "if they’d rather build and code a robot." },
  ],
  "joy-for-all-companion-pets": [
    { name: "Casio Moflin", href: "/robots/companion-robots/moflin/", reason: "for a smaller plush companion that changes how it responds over time." },
    eilik("for a touch-responsive desk character with an animated face."),
  ],

  moflin: [
    loona("if you want a robot pet that moves around the room."),
    { name: "Ropet KAMOMO", href: "/robots/companion-robots/ropet/", reason: "for animated eyes and optional spoken replies." },
  ],
  ropet: [
    { name: "Casio Moflin", href: "/robots/companion-robots/moflin/", reason: "if you want a furry robot with no camera or spoken conversation." },
    emo("for a desktop robot that walks and responds to voice commands."),
  ],

  "ozobot-evo": [
    { name: "Sphero indi", href: "/robots/educational-coding-robots/sphero-indi/", reason: "for building routes with physical cards instead of markers." },
    { name: "Makeblock mBot", href: "/robots/educational-coding-robots/makeblock-mbot/", reason: "if assembling the robot and its sensors is part of the lesson." },
  ],

  "sphero-indi": [
    { name: "Botley 2.0", href: "/robots/educational-coding-robots/botley-the-coding-robot/", reason: "for entering the route on a remote instead of laying out colour cards." },
    { name: "Sphero Mini", href: "/robots/educational-coding-robots/sphero-mini/", reason: "for a learner ready to programme with blocks or JavaScript." },
  ],
  "botley-the-coding-robot": [
    { name: "Sphero indi", href: "/robots/educational-coding-robots/sphero-indi/", reason: "if they’d rather lay out a path the robot reads as it drives." },
    { name: "Sphero Mini", href: "/robots/educational-coding-robots/sphero-mini/", reason: "to see and edit a sequence in an app." },
  ],
  "makeblock-mbot": [
    { name: "Sphero Mini", href: "/robots/educational-coding-robots/sphero-mini/", reason: "for a ready-assembled robot and short coding sessions." },
    { name: "Sphero BOLT", href: "/robots/educational-coding-robots/sphero-bolt/", reason: "for programming a display without assembling a kit." },
  ],

  "sphero-bolt": [
    { name: "Sphero Mini", href: "/robots/educational-coding-robots/sphero-mini/", reason: "for a first Sphero Edu robot without the extra display and sensors." },
    { name: "Sphero indi", href: "/robots/educational-coding-robots/sphero-indi/", reason: "for younger learners who want a screen-free activity." },
  ],
  "sphero-mini": [
    { name: "Sphero BOLT", href: "/robots/educational-coding-robots/sphero-bolt/", reason: "for longer sessions and projects that use an LED display." },
    { name: "Code & Go Robot Mouse", href: "/robots/educational-coding-robots/code-and-go-robot-mouse/", reason: "for a younger learner who can start with physical buttons instead of an app." },
  ],
  "code-and-go-robot-mouse": [
    { name: "Botley", href: "/robots/educational-coding-robots/botley-the-coding-robot/", reason: "to enter commands on a separate remote, without a screen." },
    { name: "Sphero Mini", href: "/robots/educational-coding-robots/sphero-mini/", reason: "to move on to drawing routes and coding in an app." },
  ],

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
