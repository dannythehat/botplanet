import type { APIRoute } from "astro";
import { eq } from "drizzle-orm";
import {
  deviceClassFromUserAgent,
  isSafeAffiliateDestination,
  pageTypeFromPath,
  resolveSourcePath,
  visitorKind,
  type DestinationKind,
} from "@botplanet/shared";
import { getDb, schema } from "../../lib/db";
import { amazonDestination } from "../../lib/site";
import { destinationFor } from "../../content/commerce/destinations";
import { ownerAmazonLinks, unavailableAmazonProducts } from "../../content/commerce/owner-amazon-links";
import { marketplaceFor } from "../../content/commerce/amazon-marketplaces";
import { ATTRIBUTION_HOSTS } from "../../lib/reporting";

/**
 * Retailer homepages, used only as a last-resort outbound destination for a
 * retailer whose programme has no tracked link yet. A click that lands here is
 * recorded as `retailer_home` so reporting never counts it as a product click.
 */
const RETAILER_HOME: Record<string, string> = {
  "ret-amazon": "https://www.amazon.com",
  "ret-walmart": "https://www.walmart.com",
  "ret-leslies": "https://lesliespool.com",
  "ret-dohenys": "https://www.doheny.com",
  "ret-intheswim": "https://www.intheswim.com",
  "ret-beatbot-store": "https://beatbot.com",
  "ret-aiper-store": "https://aiper.com",
  "ret-wybot-store": "https://www.wybotpool.com",
};

/**
 * Redirect keys that have been renamed, and where they now live.
 *
 * A /go/ key is pasted into emails, saved in browsers and sat in the click
 * history, so renaming one without a forwarding address turns every one of
 * those into a 404 on a buy button — the single most damaging failure the site
 * has. The Bubot's two keys said "dolphin-premier" because the record they hang
 * off still carries that stable ID, and the machine there has been a BuBlue
 * since 3 August 2026 (see migration 0006).
 *
 * 301 rather than 302, because these old keys are never coming back.
 *
 * The forwarding map has to ship BEFORE migration 0007 deletes the old rows,
 * and 0006 leaves both pairs alive in the meantime — so there is no moment at
 * which either key 404s. That ordering is the whole reason the rename is two
 * migrations rather than one.
 */
const RENAMED_KEYS: Record<string, string> = {
  "pool-dolphin-premier-amazon": "pool-bublue-bubot800p-amazon",
  "pool-dolphin-premier-leslies": "pool-bublue-bubot800p-leslies",
};

/* A GET form rather than a link: crawlers follow links, not forms. */
const continuePage = (key: string) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Continue to the shop | BotPlanet</title></head><body style="font-family:system-ui,sans-serif;background:#05070b;color:#fff;text-align:center;padding:15vh 24px"><p>One tap to continue to the shop.</p><form method="get" action="/go/${encodeURIComponent(key)}"><input type="hidden" name="go" value="1"><button type="submit" style="font-size:1.1rem;font-weight:700;padding:14px 28px;border-radius:10px;border:0">Continue</button></form></body></html>`,
    { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } },
  );

export const GET: APIRoute = async ({ params, locals, request }) => {
  const db = getDb(locals);
  const key = params.key!;

  /* Forward before touching the database. During the overlap the old row still
     exists and would resolve on its own; once 0007 removes it, a lookup here
     would 404. Checking the map first makes the behaviour the same either way. */
  const renamed = RENAMED_KEYS[key];
  if (renamed) {
    return new Response(null, {
      status: 301,
      headers: { Location: `/go/${renamed}`, "cache-control": "no-store" },
    });
  }

  const link = (
    await db.select().from(schema.redirectLinks).where(eq(schema.redirectLinks.key, key)).limit(1)
  )[0];
  if (!link) return new Response("Unknown link", { status: 404 });

  const offer = (
    await db.select().from(schema.offers).where(eq(schema.offers.id, link.offerId)).limit(1)
  )[0];
  if (!offer) return new Response("Offer unavailable", { status: 404 });

  /* ---- Resolve the destination, recording which kind it was. ---- */
  let destination: string | null = offer.affiliateDestinationUrl ?? null;
  let destinationKind: DestinationKind = destination ? "offer_destination" : "unavailable";

  /* Cloudflare resolves the country at the edge before the request reaches us.
     Used only to pick an Amazon store — never stored against a visitor, and
     never used to vary the page itself. */
  const country =
    (locals as App.Locals).runtime?.cf?.country ??
    request.headers.get("cf-ipcountry") ??
    null;
  let marketplace = "US";
  if (offer.retailerId === "ret-amazon") {
    if (unavailableAmazonProducts.has(offer.productId)) {
      return new Response("This Amazon offer is currently unavailable. Return to BotPlanet for alternatives.", { status: 410, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
    }
    const preferred = ownerAmazonLinks[offer.productId];
    if (preferred && (!country || country.toUpperCase() === "US")) {
      destination = preferred;
      destinationKind = "offer_destination";
    }
  }

  /*
   * A manually entered Amazon destination in D1 previously bypassed the
   * central tag builder and geo-routing altogether. That could cost credit
   * on an untagged US URL or show a wrong US ASIN to an overseas shopper.
   * Only normal Amazon.com retail URLs are rewritten. Short links and other
   * affiliate providers stay untouched rather than having their URLs mangled.
   */
  if (destination && offer.retailerId === "ret-amazon") {
    try {
      const parsed = new URL(destination);
      const host = parsed.hostname.toLowerCase();
      if (host === "amazon.com" || host === "www.amazon.com") {
        const exactAsin = parsed.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/i)?.[1] ?? "";
        const searchPage = parsed.pathname === "/s" || parsed.pathname === "/s/";
        if (country && country.toUpperCase() !== "US") {
          const named = (
            await db.select({ name: schema.products.name }).from(schema.products)
              .where(eq(schema.products.id, offer.productId)).limit(1)
          )[0];
          const routed = marketplaceFor(offer.productId, exactAsin, country, named?.name ?? "robot");
          destination = amazonDestination(routed.url, routed.tag);
          marketplace = routed.marketplace;
          destinationKind = routed.kind === "regional_search" || routed.kind === "us_search"
            ? "amazon_search" : "offer_destination";
        } else {
          destination = amazonDestination(destination);
          destinationKind = searchPage ? "amazon_search" : exactAsin ? "offer_destination" : "retailer_home";
        }
      }
    } catch {
      // Leave the existing URL for the safety check below to reject.
    }
  }

  if (!destination && offer.retailerId === "ret-amazon") {
    // Prefer the exact product. Job 10 captured an ASIN for six of the ten from
    // the listings recorded in Job 8, so those clicks now land on the product
    // itself rather than on a search page the customer has to work through.
    const exact = destinationFor(offer.productId, "ret-amazon");
    if (exact?.retailerProductId && exact.identifierKind === "asin") {
      /* THE NAME IS READ BEFORE THE ROUTE IS BUILT, and that is the whole
         change of 9 August 2026. A non-US visitor with no verified regional
         ASIN is sent to their own store's SEARCH for this product's name,
         because an ASIN is not a global identifier — ours for the Miko 3
         resolves to a different maker's robot on amazon.co.uk. A name cannot
         collide that way. See content/commerce/amazon-marketplaces.ts. */
      const named = (
        await db
          .select({ name: schema.products.name })
          .from(schema.products)
          .where(eq(schema.products.id, offer.productId))
          .limit(1)
      )[0];
      const routed = marketplaceFor(offer.productId, exact.retailerProductId, country, named?.name ?? null);
      destination = amazonDestination(routed.url, routed.tag);
      marketplace = routed.marketplace;
      /* Recorded distinctly so a search fallback is never counted as a product
         click. Three of the four kinds are not "we sent them to the product". */
      destinationKind = routed.kind === "regional_search" || routed.kind === "us_search"
        ? "amazon_search"
        : "offer_destination";
    } else {
      // No ASIN was ever captured for this product. A search link is an honest
      // fallback — a real tracked click to an imprecise place — and it is
      // recorded as `amazon_search` so reporting never counts it as a product
      // click or lets it be mistaken for a verified offer.
      const product = (
        await db
          .select({ name: schema.products.name })
          .from(schema.products)
          .where(eq(schema.products.id, offer.productId))
          .limit(1)
      )[0];
      const productName = product?.name ?? "robotic pool cleaner";
      if (country && country.toUpperCase() !== "US") {
        // No verified US ASIN: give international visitors a named search via
        // the same OneLink-aware routing rules as exact product destinations.
        const routed = marketplaceFor(offer.productId, "", country, productName);
        destination = amazonDestination(routed.url, routed.tag);
        marketplace = routed.marketplace;
      } else {
        destination = amazonDestination(`https://www.amazon.com/s?k=${encodeURIComponent(productName)}`);
      }
      destinationKind = "amazon_search";
    }
  } else if (!destination) {
    const home = RETAILER_HOME[offer.retailerId];
    if (home) {
      destination = home;
      destinationKind = "retailer_home";
    }
  }

  // Never redirect to an unvalidated value: anything that is not an absolute
  // http(s) URL with a real host is refused outright rather than guessed at.
  if (!destination || !isSafeAffiliateDestination(destination)) {
    return new Response("This offer link is not available right now.", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }

  /* ---- Attribution event: anonymous, no query strings, never personal. ---- */
  const sourcePage = resolveSourcePath(request.headers.get("referer"), ATTRIBUTION_HOSTS);
  /* A request that looks automated is not sent on to the retailer. A real
     shopper caught by mistake (a VPN, say) gets one button and carries on. */
  const confirmed = new URL(request.url).searchParams.get("go") === "1";
  const detected = visitorKind({
    method: request.method,
    userAgent: request.headers.get("user-agent"),
    acceptLanguage: request.headers.get("accept-language"),
    secFetchMode: request.headers.get("sec-fetch-mode"),
    purpose: request.headers.get("sec-purpose") ?? request.headers.get("purpose"),
    asOrganization: (locals as App.Locals).runtime?.cf?.asOrganization as string | undefined,
    sourcePage,
  });
  const clickRow = {
    id: crypto.randomUUID(),
    marketId: offer.marketId,
    productId: offer.productId,
    offerId: offer.id,
    retailerId: offer.retailerId,
    affiliateProgramId: offer.affiliateProgramId,
    redirectKey: key,
    /* Which Amazon store took the click. A US row from a UK visitor is a click
       we could not localise, so the cost of the unconfigured countries is
       countable rather than invisible. */
    destinationVersion: `${destinationKind}:${marketplace === "US" ? (country?.toUpperCase() === "US" ? "US" : "unknown") : marketplace}`,
    sourcePage,
    pageType: pageTypeFromPath(sourcePage),
    deviceClass: deviceClassFromUserAgent(request.headers.get("user-agent")),
    trafficSource: confirmed && detected === "bot" ? "unconfirmed" : detected,
  };

  // Logging must never cost the visitor their click. If the write fails the
  // redirect still happens and the click is simply not counted (under-reporting
  // is honest; blocking the customer is not).
  try {
    await db.insert(schema.clickEvents).values(clickRow);
  } catch {
    // Intentionally swallowed — see above. Worker logs capture the failure.
  }

  /* No page of ours behind the click is also held: a shopper pressing a buy
     button sends one, a script calling the link directly does not. */
  if ((detected === "bot" || !sourcePage) && !confirmed) return continuePage(key);

  return new Response(null, {
    status: 302,
    headers: { Location: destination, "cache-control": "no-store" },
  });
};
