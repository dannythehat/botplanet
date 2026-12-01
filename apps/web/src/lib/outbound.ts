/**
 * One rule for every link that leaves the site.
 *
 * External pages open in a new tab and carry `noopener`.
 * Affiliate clicks — `/go/` and Amazon, including owner short links — use
 * `target="_blank"` and `rel="sponsored nofollow noopener"`.
 * Internal links stay in the same tab.
 *
 * Markup should call `outboundAttrs` (or the exported rel constants) so a
 * new button cannot ship with a weaker rel. `auditOutboundSource` is what
 * the test runs against the templates.
 */

export const AFFILIATE_REL = "sponsored nofollow noopener";
export const EXTERNAL_REL = "nofollow noopener";

const AFFILIATE_TOKENS = ["sponsored", "nofollow", "noopener"] as const;
const EXTERNAL_TOKENS = ["noopener"] as const;

export type OutboundKind = "affiliate" | "external" | "internal" | "skip";

const AMAZON_HOST =
  /^(?:www\.)?amazon\.com(?:\.au|\.br|\.mx)?$|^(?:www\.)?amazon\.(?:co\.uk|ca|de|fr|it|es|nl|se|pl|co\.jp)$|^link\.amazon$/i;

export function classifyHref(href: string): OutboundKind {
  const raw = href.trim();
  if (!raw || raw.startsWith("#") || /^(?:mailto|tel|javascript):/i.test(raw)) return "skip";
  if (raw.startsWith("/go/") || raw === "/go") return "affiliate";
  if (raw.startsWith("/") || raw.startsWith("./") || raw.startsWith("../") || raw.startsWith("?")) return "internal";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "skip";
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return "skip";
  const host = url.hostname.toLowerCase();
  if (host === "botplanet.io" || host === "www.botplanet.io") {
    return url.pathname === "/go" || url.pathname.startsWith("/go/") ? "affiliate" : "internal";
  }
  if (AMAZON_HOST.test(host)) return "affiliate";
  return "external";
}

/** Data attributes the click beacon reads. Omitted keys are left off the tag. */
export function affiliateTrack(
  placement: string,
  product?: string | null,
  merchant?: string | null,
): Record<string, string> {
  const attrs: Record<string, string> = { "data-placement": placement };
  if (product) attrs["data-product"] = product;
  if (merchant) attrs["data-merchant"] = merchant;
  return attrs;
}

/** Attributes for an anchor whose href is already known. Internal links get none. */
export function outboundAttrs(
  href: string,
  track?: { placement: string; product?: string | null; merchant?: string | null },
): { target?: "_blank"; rel?: string } & Record<string, string> {
  const kind = classifyHref(href);
  if (kind === "affiliate") {
    return { target: "_blank", rel: AFFILIATE_REL, ...(track ? affiliateTrack(track.placement, track.product, track.merchant) : {}) };
  }
  if (kind === "external") return { target: "_blank", rel: EXTERNAL_REL };
  return {};
}

/**
 * Dynamic href expressions whose destination is not a string literal.
 * Anything else that is not a literal is treated as internal navigation
 * (product paths, author paths, category hrefs) and must stay same-tab.
 */
const DYNAMIC_KIND: Record<string, OutboundKind> = {
  "e.sourceUrl": "external",
  "pick.sourceHref": "external",
  "pick.buyHref": "affiliate",
  "video.url": "external",
  "item.url": "affiliate",
  "item.source": "external",
  "p.manualUrl": "external",
  "s.dashboardLink": "external",
  "c.link": "external",
  "makerStore.url": "external",
  "product.amazon": "affiliate",
};

function classifyExpression(expr: string): OutboundKind {
  const trimmed = expr.trim();
  const literal = trimmed.match(/^`([\s\S]*)`$/) ?? trimmed.match(/^["']([\s\S]*)["']$/);
  if (literal) return classifyHref(literal[1]);
  if (trimmed.includes("/go/")) return "affiliate";
  const embedded = trimmed.match(/https?:\/\/[^`'"]+/);
  if (embedded) return classifyHref(embedded[0]);
  return DYNAMIC_KIND[trimmed] ?? "internal";
}

function relTokens(tag: string): Set<string> {
  const tokens = new Set<string>();
  const literal = tag.match(/\brel\s*=\s*["']([^"']*)["']/i);
  if (literal) for (const t of literal[1].split(/\s+/)) if (t) tokens.add(t);
  const expr = tag.match(/\brel\s*=\s*\{([^}]+)\}/);
  if (expr) {
    const value = expr[1];
    if (value.includes("AFFILIATE_REL")) for (const t of AFFILIATE_TOKENS) tokens.add(t);
    if (value.includes("EXTERNAL_REL")) for (const t of EXTERNAL_TOKENS) tokens.add(t);
    if (value.includes("outboundAttrs")) {
      for (const t of AFFILIATE_TOKENS) tokens.add(t);
    }
    const quoted = value.match(/["']([^"']*)["']/);
    if (quoted) for (const t of quoted[1].split(/\s+/)) if (t) tokens.add(t);
  }
  if (tag.includes("...outboundAttrs(")) for (const t of AFFILIATE_TOKENS) tokens.add(t);
  return tokens;
}

function hasBlankTarget(tag: string): boolean {
  return /\btarget\s*=\s*["']_blank["']/i.test(tag) || /\btarget\s*=\s*\{["']_blank["']\}/.test(tag) || tag.includes("...outboundAttrs(");
}

function hrefExpression(tag: string): string | null {
  const quoted = tag.match(/\bhref\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/);
  if (quoted) return quoted[1];
  const braced = tag.match(/\bhref\s*=\s*\{(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\}/);
  if (braced) return braced[1];
  const expr = tag.match(/\bhref\s*=\s*(?:\{([^{}]*)\}|\{(`[\s\S]*?`)\}|\{("[^"]*")\})/);
  if (expr) return (expr[1] ?? expr[2] ?? expr[3]).trim();
  const simple = tag.match(/\bhref\s*=\s*\{([^}]+)\}/);
  return simple ? simple[1].trim() : null;
}

/** Violations in one source file. Empty means the file follows the rule. */
export function auditOutboundSource(source: string, file: string): string[] {
  const violations: string[] = [];
  const tags = source.match(/<a\b[^>]*>/gi) ?? [];
  tags.forEach((tag, index) => {
    const href = hrefExpression(tag);
    if (!href) return;
    const kind = classifyExpression(href);
    if (kind === "skip") return;
    const where = `${file}: <a> #${index + 1} (${href})`;
    if (kind === "internal") {
      if (/\btarget\s*=\s*["']_blank["']/i.test(tag)) {
        violations.push(`${where} is internal and must stay in the same tab`);
      }
      return;
    }
    const need = kind === "affiliate" ? AFFILIATE_TOKENS : EXTERNAL_TOKENS;
    const tokens = relTokens(tag);
    const missing = need.filter((t) => !tokens.has(t));
    if (!hasBlankTarget(tag) || missing.length) {
      violations.push(
        `${where} is ${kind} and needs target="_blank"${missing.length ? ` and rel ${missing.join(" ")}` : ""}`,
      );
    }
  });

  for (const match of source.matchAll(/(\w+)\.href\s*=\s*([^;\n]+)/g)) {
    const id = match[1];
    const rhs = match[2].trim();
    const kind = classifyExpression(rhs.includes("amazon") || rhs.includes("/go/") ? (rhs.includes("http") ? rhs : "`https://www.amazon.com/`") : rhs);
    const affiliateish = /amazon|\/go\//i.test(rhs);
    const externalish = /https?:\/\//i.test(rhs);
    const resolved: OutboundKind = affiliateish ? "affiliate" : externalish ? classifyExpression(rhs) : kind === "affiliate" || kind === "external" ? kind : "internal";
    if (resolved !== "affiliate" && resolved !== "external") continue;
    const targetOk = new RegExp(`\\b${id}\\.target\\s*=\\s*['"]_blank['"]`).test(source);
    const rel = new RegExp(`\\b${id}\\.rel\\s*=\\s*['"]([^'"]+)['"]`).exec(source);
    const tokens = new Set((rel?.[1] ?? "").split(/\s+/).filter(Boolean));
    const need = resolved === "affiliate" ? AFFILIATE_TOKENS : EXTERNAL_TOKENS;
    const missing = need.filter((t) => !tokens.has(t));
    if (!targetOk || missing.length) {
      violations.push(
        `${file}: ${id}.href = ${rhs} is ${resolved} and needs target="_blank"${missing.length ? ` and rel ${missing.join(" ")}` : ""}`,
      );
    }
  }

  return violations;
}
