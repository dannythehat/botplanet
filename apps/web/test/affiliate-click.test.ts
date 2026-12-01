import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AFFILIATE_EVENT, affiliateEventFor, affiliatePagePath, type AffiliateAnchor } from "../src/lib/affiliate-click";

function anchor(href: string, attrs: Record<string, string> = {}): AffiliateAnchor {
  return { href, getAttribute: (name) => attrs[name] ?? null };
}

describe("affiliate click events", () => {
  it("strips recommendation tokens and query strings from the page path", () => {
    expect(affiliatePagePath("/recommendation/secret-token/?x=1")).toBe("/recommendation/");
    expect(affiliatePagePath("/robots/robotic-pool-cleaners/wybot-c1/")).toBe("/robots/robotic-pool-cleaners/wybot-c1/");
  });

  it("builds a beacon hit for every affiliate surface", () => {
    const go = affiliateEventFor(
      anchor("https://botplanet.io/go/pool-wybot-c1-amazon", {
        "data-placement": "buy-box",
        "data-product": "wybot-c1",
        "data-merchant": "Amazon",
      }),
      "/robots/robotic-pool-cleaners/wybot-c1/",
    );
    expect(go).toMatchObject({
      source_path: "/robots/robotic-pool-cleaners/wybot-c1/",
      destination_kind: "internal_redirect",
      affiliate_key: "pool-wybot-c1-amazon",
      product_slug: "wybot-c1",
      merchant: "amazon",
      placement: "buy-box",
      transport_type: "beacon",
    });

    const direct = affiliateEventFor(
      anchor("https://www.amazon.com/dp/B07DLM5DL7?tag=botplanet-20", {
        "data-placement": "new-robot-buy",
        "data-product": "sphero-bolt",
      }),
      "/robots/educational-coding-robots/sphero-bolt/",
    );
    expect(direct).toMatchObject({
      destination_kind: "amazon_product",
      affiliate_key: "B07DLM5DL7",
      product_slug: "sphero-bolt",
      merchant: "amazon",
      placement: "new-robot-buy",
      transport_type: "beacon",
    });
    expect(JSON.stringify(direct)).not.toContain("tag=");

    const shortLink = affiliateEventFor(
      anchor("https://link.amazon/B06gfzxJ1", { "data-placement": "new-robot-buy", "data-product": "emopet-ai-desk-robot" }),
      "/robots/companion-robots/emopet-ai-desk-robot/",
    );
    expect(shortLink).toMatchObject({
      destination_kind: "amazon_owner_short_link",
      affiliate_key: "B06gfzxJ1",
      product_slug: "emopet-ai-desk-robot",
      merchant: "amazon",
      placement: "new-robot-buy",
    });

    const search = affiliateEventFor(
      anchor("https://www.amazon.com/s?k=Ruko+18011+Robot+Dog+Toy&tag=botplanet-20", {
        "data-placement": "guide-buy",
        "data-product": "ruko",
      }),
      "/guides/robot-dog-toys/",
    );
    expect(search).toMatchObject({
      destination_kind: "amazon_search",
      affiliate_key: "search",
      product_slug: "ruko",
      placement: "guide-buy",
      transport_type: "beacon",
    });
    expect(JSON.stringify(search)).not.toContain("Ruko");

    const sticky = affiliateEventFor(
      anchor("/go/code-sphero-bolt-amazon", { "data-placement": "sticky-buy-bar", "data-product": "sphero-bolt" }),
      "/robots/educational-coding-robots/sphero-bolt/?ref=email",
    );
    expect(sticky).toMatchObject({
      source_path: "/robots/educational-coding-robots/sphero-bolt/",
      affiliate_key: "code-sphero-bolt-amazon",
      product_slug: "sphero-bolt",
      merchant: "amazon",
      placement: "sticky-buy-bar",
    });

    const result = affiliateEventFor(
      anchor("/go/comp-casio-moflin-amazon", { "data-placement": "botmatch-result", "data-product": "moflin", "data-merchant": "ret-amazon" }),
      "/recommendation/abc123token",
    );
    expect(result?.source_path).toBe("/recommendation/");
    expect(result?.placement).toBe("botmatch-result");
    expect(result?.product_slug).toBe("moflin");
    expect(result?.merchant).toBe("amazon");
    expect(result?.transport_type).toBe("beacon");
  });

  it("ignores internal links and manufacturer links", () => {
    expect(affiliateEventFor(anchor("/robots/companion-robots/loona/"), "/guides/robot-dog-toys/")).toBeNull();
    expect(affiliateEventFor(anchor("https://www.unitree.com/go2/"), "/guides/robot-dog-toys/")).toBeNull();
    expect(affiliateEventFor(anchor("mailto:hello@botplanet.io"), "/contact/")).toBeNull();
  });

  it("derives product and merchant from the redirect key when the tag has no data attributes", () => {
    const hit = affiliateEventFor(anchor("/go/pool-wybot-c1-amazon"), "/robots/robotic-pool-cleaners/wybot-c1/");
    expect(hit).toMatchObject({
      product_slug: "pool-wybot-c1",
      merchant: "amazon",
      placement: "link",
      affiliate_key: "pool-wybot-c1-amazon",
    });
  });

  it("is the only affiliate_outbound sender, and it uses the beacon transport", () => {
    const layout = readFileSync("apps/web/src/layouts/Base.astro", "utf8");
    expect(layout).toContain("bindAffiliateClickTracking");
    expect(layout).toContain("AFFILIATE_EVENT");
    expect(layout.match(/affiliate_outbound/g) ?? []).toHaveLength(0);
    const source = readFileSync("apps/web/src/lib/affiliate-click.ts", "utf8");
    expect(AFFILIATE_EVENT).toBe("affiliate_outbound");
    expect(source).toContain('transport_type: "beacon"');
    expect(source).toContain('link.target = "_blank"');
  });
});
