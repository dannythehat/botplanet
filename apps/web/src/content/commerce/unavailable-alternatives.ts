/**
 * When a robot cannot be bought on Amazon right now, the buy box says so and
 * points at a similar robot that can. Each target has to be on sale on Amazon
 * with a working buy button (a test checks this).
 */
export interface UnavailableAlternative {
  /** Product id of the similar robot. */
  productId: string;
  name: string;
  slug: string;
  categorySlug: string;
  /** One plain sentence on why it is a fair swap. */
  because: string;
}

export const UNAVAILABLE_ALTERNATIVES: Readonly<Record<string, UnavailableAlternative>> = {
  "prod-loona": { productId: "prod-vector-2", name: "Vector 2", slug: "vector-2", categorySlug: "companion-robots", because: "A small robot with a lot of personality that you can order now." },
  "prod-eilik": { productId: "prod-vector-2", name: "Vector 2", slug: "vector-2", categorySlug: "companion-robots", because: "Another desk robot with real character, and it is in stock." },
  "prod-living-ai-emo": { productId: "prod-vector-2", name: "Vector 2", slug: "vector-2", categorySlug: "companion-robots", because: "Another desk robot with real character, and it is in stock." },
  "prod-cozmo": { productId: "prod-vector-2", name: "Vector 2", slug: "vector-2", categorySlug: "companion-robots", because: "A small desk robot with the same kind of character." },
  "prod-ropet": { productId: "prod-moflin", name: "Moflin", slug: "moflin", categorySlug: "companion-robots", because: "A soft robot pet that responds when held, without a camera or spoken chat." },
  "prod-miko-3": { productId: "prod-makeblock-mbot", name: "Makeblock mBot", slug: "makeblock-mbot", categorySlug: "educational-coding-robots", because: "A learning robot for children that you can buy today." },
  "prod-moxie": { productId: "prod-makeblock-mbot", name: "Makeblock mBot", slug: "makeblock-mbot", categorySlug: "educational-coding-robots", because: "A learning robot for children that is still supported and on sale." },
  "prod-cop-rose-x5s": { productId: "prod-ecovacs-winbot-w1-pro", name: "ECOVACS WINBOT W1 Pro", slug: "ecovacs-winbot-w1-pro", categorySlug: "window-cleaning-robots", because: "A low-priced window robot from a brand with real support." },
};
