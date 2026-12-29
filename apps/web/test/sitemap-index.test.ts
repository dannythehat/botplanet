import { describe, expect, it } from "vitest";
import type { APIContext } from "astro";
import { GET } from "../src/pages/sitemap-index.xml";
import { normalisePath, resolveRedirect } from "../src/lib/routing";

const legacyPath = "/sitemap-index.xml";

describe("legacy sitemap index compatibility", () => {
  it("serves a valid XML index referencing the existing canonical sitemap once", async () => {
    const response = await GET({} as APIContext);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/xml");
    const xml = await response.text();
    expect(xml).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      '  <sitemap><loc>https://botplanet.io/sitemap.xml</loc></sitemap>\n' +
      '</sitemapindex>\n',
    );
  });

  it("is a file path and not a redirect or trailing-slash page", () => {
    expect(normalisePath(legacyPath)).toBe(legacyPath);
    expect(resolveRedirect(legacyPath)).toBeNull();
  });
});
