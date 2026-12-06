# BotPlanet media rollout

Owner request, 6 December 2026: extend the approved chess-guide treatment to the site without harming SEO. Work page by page. Do not copy the chess layout wholesale to different kinds of pages.

The starting [sitemap](https://botplanet.io/sitemap.xml) had 115 URLs: 75 product reviews, 7 buying guides (including chess), 11 other category pages, 6 advice articles, 1 head-to-head, 3 discovery pages and 12 utility or trust pages. The [rollout ledger](botplanet-media-rollout.csv) covers them all. Refresh it from the live sitemap when new retail/editorial pages launch. “Complete” means the media is verified and live. “Review separately” means visual consistency only where it helps the reader; for example, do not add a robot video to the privacy policy or make the homepage load five players.

## Media standards

- Product reviews use `apps/web/src/content/review-media.json` and the shared photo gallery and click-to-play YouTube components. Use 3–5 useful, visibly different photos of the exact model where available. Keep model variants explicit, no generated product likeness presented as a photo, no mismatched product videos, no image copyright transfer assumptions, no affiliate-product substitutions.
- Manufacturer sources or trusted existing licensed assets first. Verify exact source and actual image MIME; use small responsive images where available, accurate alt text and no decorative visible captions under the galleries. If you have not verified usable photos for a product, keep its existing media and mark the blocker briefly.
- Check YouTube title/channel and exact model in action plus oEmbed where available. No player or remote YouTube requests before play; keep a normal fallback watch link. If no good clip exists, skip it rather than guess.
- Keep the page’s lead asset and established product and editorial schema, index policy, canonical, H1, title, intent, internal links, disclosure and affiliate destinations. Do not alter keyword assignments, paths, redirects, offers, or prices as part of this visual rollout. Existing evidential imagery and attribution notes remain when they explain a claim.
- Product pages first, ordered by search impressions and usable purchase links, not commission. This pilot covers coding robots and companions, with two sections of the robot-dog guide. Next finish that guide and move through ranked guides, reviews by category, head-to-head and hubs. Keep discovery and utility pages on the existing design system; do not make a category page compete with a buying guide for the same term.

## Hero coverage

Include a relevant hero in each owner-approved batch. Use the existing exact-model manufacturer or retailer image when accurate, with a mobile-first composition so it appears beside the title or immediately beneath it. For multi-product guides, use a curated exact-product photo lineup or clearly editorial art. Use page-relevant art on navigation and informational pages, not an unrelated product or the same stock photo everywhere. Preserve Open Graph, schema image and existing paths unless a separate metadata update is intended. Verify image bytes, responsive dimensions, alt text and mobile placement. Track existing hero quality and missing images as each batch is reviewed, rather than starting unapproved downstream batches.

The robot-dog hero batch covers the buying guide and the four dog reviews. Review disclosure stays once in the prose; do not repeat it as a hero badge and an evidence fact.

## Owner review gate

No scheduled batches. Finish one batch, share the checked pages with Danny and wait for his explicit approval before starting another. The Golden Pup in the dog guide is not the Companion Pet Cat reviewed on the separate product page; keep their photos, videos and purchase links distinct.

## Release gate

Before pushing a batch, capture production HTTP/title/H1/meta robots/canonical/Open Graph, existing links and JSON-LD for affected URLs. Run tests, typecheck, and Astro build as required by the production workflow. Exercise touch, arrows, thumbnails, keyboard, video activation and no preloaded iframe in desktop/mobile browser fixtures. Check the source links, image bytes, and exact US affiliate hrefs. Use a fast-forward or an ordinary tested merge from current main; never force-push. After the Cloudflare deploy, check live markup and compare against captures; investigate unexpected differences before moving on. If unrelated workflows or concurrent edits change the same page, rebase or defer the affected item. Only report changes actually verified live.

Pilot scope: review pages for Sphero BOLT, Sphero Mini, Ruko 18011, Eilik, Living.AI EMO, Loona and SenseRobot Chess Lite. The Robot Dog Toys guide reuses the verified Ruko and Loona assets, with its buying links unchanged; other picks remain queued.
