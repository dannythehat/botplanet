/**
 * What an affiliate click tells GA4.
 *
 * Amazon Associates counted the sale-side click. GA4 did not, because /go/
 * used to navigate this tab: gtag only queues the hit, and the next page
 * unloaded before gtag.js flushed it. `transport_type: beacon` is how gtag
 * sends with navigator.sendBeacon, which survives that unload. Opening the
 * retailer in a new tab keeps the queue alive even when the library has not
 * loaded yet. Both are required; either one alone misses a real click.
 *
 * The payload is a path, a key and labels. No query string, no recommendation
 * token, no search keywords.
 */

export const AFFILIATE_EVENT = "affiliate_outbound";

const AMAZON_HOST =
  /^(?:www\.)?amazon\.com(?:\.au|\.br|\.mx)?$|^(?:www\.)?amazon\.(?:co\.uk|ca|de|fr|it|es|nl|se|pl|co\.jp)$/i;

/** Last segment of a /go/ key when it names the retailer. */
const MERCHANT_SUFFIXES = ["amazon", "walmart", "leslies", "dohenys", "intheswim", "wybot", "beatbot", "aiper", "hobot"];

export interface AffiliateAnchor {
  href: string;
  getAttribute(name: string): string | null;
}

export interface AffiliateEvent {
  source_path: string;
  destination_kind: string;
  affiliate_key: string;
  product_slug: string;
  merchant: string;
  placement: string;
  transport_type: "beacon";
}

const clip = (value: string): string => {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > 100 ? clean.slice(0, 100) : clean;
};

/** Page path safe to store: no query, no recommendation token. */
export function affiliatePagePath(pathname: string): string {
  const path = pathname.split("?")[0].split("#")[0] || "/";
  return path.replace(/^\/recommendation\/[^/]+\/?/, "/recommendation/");
}

function merchantLabel(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback;
  const cleaned = raw
    .toLowerCase()
    .replace(/^ret-/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clip(cleaned || fallback);
}

function fromGoKey(key: string): { merchant: string; product: string } {
  for (const suffix of MERCHANT_SUFFIXES) {
    if (key.endsWith(`-${suffix}`)) {
      return { merchant: suffix, product: key.slice(0, -(suffix.length + 1)) || key };
    }
  }
  return { merchant: "unknown", product: key };
}

/**
 * The event for this anchor, or null when the click is not an affiliate click.
 * Affiliate means a /go/ redirect or a direct Amazon / link.amazon URL.
 */
export function affiliateEventFor(anchor: AffiliateAnchor, pagePath: string, pageHref = "https://botplanet.io/"): AffiliateEvent | null {
  let page: URL;
  try {
    page = new URL(pageHref);
  } catch {
    page = new URL("https://botplanet.io/");
  }
  let url: URL;
  try {
    url = new URL(anchor.href, page);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  /* /go/ on the host the reader is actually on. Production is botplanet.io;
     www and the apex are the same site, and a relative /go/ href resolves
     against the page, so a preview host is not mistaken for Amazon. */
  const sameSite = host === page.hostname.toLowerCase() || ((host === "botplanet.io" || host === "www.botplanet.io") && (page.hostname === "botplanet.io" || page.hostname === "www.botplanet.io"));
  const goKey = sameSite ? url.pathname.match(/^\/go\/([a-z0-9-]+)\/?$/i)?.[1] ?? "" : "";
  const amazon = !sameSite && AMAZON_HOST.test(host);
  const shortAmazon = !sameSite && host === "link.amazon";
  if (!goKey && !amazon && !shortAmazon) return null;

  const parsed = goKey ? fromGoKey(goKey.toLowerCase()) : null;
  const asin = amazon ? url.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/i)?.[1] ?? "" : "";
  const search = amazon && (url.pathname === "/s" || url.pathname === "/s/");
  const destination_kind = goKey
    ? "internal_redirect"
    : shortAmazon
      ? "amazon_owner_short_link"
      : asin
        ? "amazon_product"
        : search
          ? "amazon_search"
          : "amazon_other";
  const affiliate_key = goKey
    ? goKey.toLowerCase()
    : asin
      ? asin.toUpperCase()
      : shortAmazon
        ? url.pathname.replace(/^\/+|\/+$/g, "") || "short-link"
        : search
          ? "search"
          : "amazon";

  const product = anchor.getAttribute("data-product") || parsed?.product || (shortAmazon ? affiliate_key : "") || affiliate_key;
  const merchant = merchantLabel(
    anchor.getAttribute("data-merchant"),
    parsed?.merchant || (amazon || shortAmazon ? "amazon" : "unknown"),
  );
  const placement = clip(anchor.getAttribute("data-placement") || "link");

  return {
    source_path: affiliatePagePath(pagePath),
    destination_kind,
    affiliate_key: clip(affiliate_key),
    product_slug: clip(product),
    merchant,
    placement,
    transport_type: "beacon",
  };
}

type SendEvent = (name: string, params: AffiliateEvent) => void;

/**
 * Capture-phase listener. Sets target=_blank before the browser follows the
 * link, then hands gtag a beacon hit. Failures never block the click.
 */
export function bindAffiliateClickTracking(doc: Document, send: SendEvent): void {
  const onClick = (event: Event) => {
    if (!event.isTrusted) return;
    if (event.type === "auxclick" && (event as MouseEvent).button !== 1) return;
    const raw = event.target;
    if (!(raw instanceof Element)) return;
    const link = raw.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const hit = affiliateEventFor(link, doc.location?.pathname || "/", doc.location?.href || "https://botplanet.io/");
    if (!hit) return;
    if (link.target !== "_blank") link.target = "_blank";
    try {
      send(AFFILIATE_EVENT, hit);
    } catch {
      // A broken analytics call must not swallow the click.
    }
  };
  doc.addEventListener("click", onClick, true);
  doc.addEventListener("auxclick", onClick, true);
}
