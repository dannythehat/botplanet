import type { APIRoute } from "astro";
import { SITE_URL } from "../lib/seo";

/**
 * Compatibility endpoint for the old sitemap index still submitted in Google
 * Search Console. Keep sitemap.xml as the sole source of indexable URLs, rather
 * than maintaining a second URL list or returning a 404 to existing crawlers.
 */
export const GET: APIRoute = () => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  `  <sitemap><loc>${SITE_URL}/sitemap.xml</loc></sitemap>\n` +
  `</sitemapindex>\n`,
  { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } },
);
