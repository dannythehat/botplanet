import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { REDIRECT_KEYS, destinationFor } from "../src/content/commerce/destinations";
import { unavailableAmazonProducts } from "../src/content/commerce/owner-amazon-links";

const read = (file: string) => readFileSync(new URL("../src/" + file, import.meta.url), "utf8");

describe("targeted BotPlanet purchase shortcuts", () => {
  it("uses the reviewed ASINs and does not send guide readers to the disabled Loona Amazon route", () => {
    const guide = read("pages/guides/robot-dog-toys.astro");
    expect(unavailableAmazonProducts.has("prod-loona")).toBe(true);
    expect(guide).not.toContain("/go/comp-loona-amazon");
    expect(guide).toContain("Loona is currently unavailable on Amazon.");
    expect(guide).not.toContain("See Loona at KEYi");
    expect(destinationFor("prod-ruko-18011", "ret-amazon")?.retailerProductId).toBe("B0FLXCXPHD");
    expect(destinationFor("prod-contixo-r3", "ret-amazon")?.retailerProductId).toBe("B08JJG6K85");
    expect(guide).toContain("/go/" + REDIRECT_KEYS["prod-contixo-r3"]);
    expect(guide.indexOf('id="dog-shop-heading"')).toBeLessThan(guide.indexOf('id="compare"'));
    expect(guide).toContain('placement: "guide-quick-buy"');
    expect(guide).toContain("(paid link)");
  });

  it("only requests an early review link when the existing offer key matches the exact reviewed variant", () => {
    const article = read("components/ReviewArticle.astro");
    const header = read("components/ReviewHeader.astro");
    expect(article).toContain(REDIRECT_KEYS["prod-contixo-r3"]);
    expect(article).toContain(REDIRECT_KEYS["prod-sphero-bolt"]);
    expect(article).toContain("offer.redirectKey === quickPurchase?.key");
    expect(article).toContain("!quickOffer && lead?.redirectKey");
    expect(header).toContain('placement="review-hero-buy"');
    expect(header.indexOf('bp-rev__offer')).toBeLessThan(header.indexOf('bp-rev__suits'));
    expect(destinationFor("prod-sphero-bolt", "ret-amazon")?.retailerProductId).toBe("B07DLM5DL7");
  });
});
