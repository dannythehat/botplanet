/**
 * Robot-dog commercial seed — offers and redirect keys for the four ASINs
 * pinned on 1 December 2026.
 *
 * THE PRICE HERE NEVER REACHES A READER. snapshotMinor is the Amazon-reported
 * figure from the DataForSEO Merchant API scrape at 09:16–09:17 Europe/Kiev
 * that day, stored as snapshot / indicative. The freshness gate does not
 * publish it. A current price has to come from the refresh service with its
 * own check date.
 *
 * Sibling ASINs are not seeded. See the comment on each row and
 * commerce/destinations.ts. In particular B0F4R2DNFF is a second Ruko 18011
 * listing and must not replace B0FLXCXPHD.
 */
import type { offers, redirectLinks } from "../../src/schema/commercial.js";

const USD = "USD";

interface RobotDogOfferSeed {
  id: string;
  productId: string;
  asin: string;
  redirectKey: string;
  /** Amazon-reported price in minor units on 1 December 2026. Never published. */
  snapshotMinor: number;
}

const offerSeeds: RobotDogOfferSeed[] = [
  /* B0FLXCXPHD only. B0F4R2DNFF carried the same Amazon-reported $56.52 and
     the same 4.5/427 counts on 1 December 2026 and is a different listing.
     The ASIN-equality check is what keeps a refresh from treating them as one. */
  { id: "off-ruko-18011-amazon", productId: "prod-ruko-18011", asin: "B0FLXCXPHD", redirectKey: "dog-ruko-18011-amazon", snapshotMinor: 5652 },
  /* Pink listing only. Other colours need their own ASIN rows. */
  { id: "off-contixo-r3-amazon", productId: "prod-contixo-r3", asin: "B08JJG6K85", redirectKey: "dog-contixo-r3-pink-amazon", snapshotMinor: 2799 },
  /* Pre-assembled, lite servos. Not alloy B0FNT2CXFR, not construction
     B0FV4ZSD7V, not the older Bittle B08T8XN3MF. */
  { id: "off-bittle-x-v2-amazon", productId: "prod-petoi-bittle-x-v2", asin: "B0FV4Z5XT5", redirectKey: "dog-bittle-x-v2-lite-amazon", snapshotMinor: 33900 },
  /* Standard Kit. Not MechDog Pro B0F32PHYF8. */
  { id: "off-mechdog-standard-amazon", productId: "prod-mechdog-standard", asin: "B0D9VYRS97", redirectKey: "dog-mechdog-standard-amazon", snapshotMinor: 29999 },
];

export const offerRows: (typeof offers.$inferInsert)[] = offerSeeds.map((o) => ({
  id: o.id,
  productId: o.productId,
  retailerId: "ret-amazon",
  marketId: "us",
  affiliateProgramId: "ap-amazon-us",
  currencyCode: USD,
  basePriceMinor: o.snapshotMinor,
  deliveryPriceMinor: null,
  totalLandedMinor: null,
  stockStatus: "unknown",
  deliveryMinDays: null,
  deliveryMaxDays: null,
  warrantySummary: null,
  returnsUrl: null,
  redirectKey: o.redirectKey,
  affiliateDestinationUrl: null,
  commissionValueBp: null,
  source: "manual",
  freshnessClass: "indicative",
  confidence: "low",
  priceVerification: "snapshot",
  sellerIdentity: null,
  offerStatus: "active",
}));

export const redirectLinkRows: (typeof redirectLinks.$inferInsert)[] = offerSeeds.map((o) => ({
  key: o.redirectKey,
  offerId: o.id,
  active: true,
}));
