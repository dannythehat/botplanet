/**
 * Maker's own store, for robots we cannot link to on Amazon.
 *
 * These are plain links with no affiliate tracking, so they carry no commission
 * and no "sponsored" rel. A product only appears here when its maker sells it
 * directly and the store address was seen on the maker's own site. The page
 * shows this button only when the product has no usable Amazon button.
 */
export interface MakerStore {
  /** Shown as "Buy from {name}". */
  name: string;
  url: string;
}

export const MAKER_STORES: Readonly<Record<string, MakerStore>> = {
  "prod-loona": { name: "KEYi Robot", url: "https://keyirobot.com/collections/all-products" },
  "prod-eilik": { name: "Energize Lab", url: "https://store.energizelab.com/products/eilik" },
  "prod-miko-3": { name: "Miko", url: "https://miko.ai/products/miko-3" },
  "prod-living-ai-emo": { name: "Living.AI", url: "https://living.ai/emo/" },
};
