# BotPlanet media rollout

Owner request, 6 December 2026: extend the approved chess-guide treatment to the site without harming SEO. Work page by page. Do not copy the chess layout wholesale to different kinds of pages.

The starting [sitemap](https://botplanet.io/sitemap.xml) had 115 URLs: 75 product reviews, 7 buying guides (including chess), 11 other category pages, 6 advice articles, 1 head-to-head, 3 discovery pages and 12 utility or trust pages. The [rollout ledger](botplanet-media-rollout.csv) covers them all. Refresh it from the live sitemap when new retail/editorial pages launch. “Complete” means the media is verified and live. “Review separately” means visual consistency only where it helps the reader; for example, do not add a robot video to the privacy policy or make the homepage load five players.

## Media standards

- Product reviews use `apps/web/src/content/review-media.json` and the shared photo gallery and click-to-play YouTube components. Use 3–5 useful, visibly different photos of the exact model where available. Keep model variants explicit, no generated product likeness presented as a photo, no mismatched product videos, no image copyright transfer assumptions, no affiliate-product substitutions.
- Manufacturer sources or trusted existing licensed assets first. Verify exact source and actual image MIME; use small responsive images where available, accurate alt text and no decorative visible captions under the galleries. If you have not verified usable photos for a product, keep its existing media and mark the blocker briefly.
- Check YouTube title/channel and exact model in action plus oEmbed where available. No player or remote YouTube requests before play; keep a normal fallback watch link. If no good clip exists, skip it rather than guess.
- Keep the page’s established metadata imagery and product and editorial schema, index policy, canonical, H1, title, intent, internal links, disclosure and affiliate destinations. Do not alter keyword assignments, paths, redirects, offers, or prices as part of this visual rollout. Existing evidential imagery and attribution notes remain when they explain a claim.
- Product pages first, ordered by search impressions and usable purchase links, not commission. The pilot covers selected coding robots and companions. The robot-dog guide is also complete. Move through ranked guides, reviews by category, head-to-head and hubs. Keep discovery and utility pages on the existing design system; do not make a category page compete with a buying guide for the same term.

## Hero coverage: required on every revamped page

- Give each page a distinct, original hero composition. Put it beside the heading on wide screens and just below the heading or verdict on phones, before the specification blocks. Adapt the chess guide’s layout to each page’s intent rather than copying the same artwork everywhere.
- On product reviews, use a real photo of the exact model and variant, with a page-specific presentation. Do not invent a product photo. If the exact model cannot be confirmed, leave the page unapproved and record the missing asset.
- Use original editorial artwork or a photo composition for guides, comparisons and informational pages. Where the hero presents a lineup, match every pick and the stated count. The robot-dog shelf cover shows all six exact products in one scene.
- Check every hero at 320 px, 390 px and desktop. It must load, show the key subject without cropping it out, have accurate alt text and ship in a responsive, appropriately sized format. Keep Open Graph and schema images stable unless separately changing them with review.
- Keep one honest sourcing note in review prose when applicable. Do not repeat it as a hero badge and an evidence fact.

## Owner review gate

No scheduled batches. Finish one batch, share the checked pages with Danny and wait for his explicit approval before starting another. The Golden Pup in the dog guide is not the Companion Pet Cat reviewed on the separate product page; keep their photos, videos and purchase links distinct.

## Editorial gate

Read each rendered page from headline to footer on mobile and desktop. Review the verdict, suitability cards, every section, captions, and buttons. Remove jargon, patronising phrasing, contradictory recommendations, and vague references such as “two good ones”. Explain the actual product trade-off. When naming an alternative, link the exact product and explain in a few words why it fits the named use. Do not invent delivery or returns assumptions to justify a recommendation. Before leaving a dated number or absolute claim in place, confirm it against a suitable source or qualify it. A media-only pass does not complete this gate.

## Release gate

Before pushing a batch, record the affected live URLs and their HTTP status, redirects, canonical, index/robots policy, SEO title, meta description, H1, Open Graph, JSON-LD, sitemap membership, internal links and exact affiliate destinations. Preserve search intent and keyword ownership. Run tests, typecheck, and Astro build as required by the production workflow. Exercise touch, arrows, thumbnails, keyboard, video activation and no preloaded iframe in desktop/mobile browser fixtures. Check the source links, image bytes, and exact US affiliate hrefs. Use a fast-forward or an ordinary tested merge from current main; never force-push. After the Cloudflare deploy, verify the live hero and galleries and compare the same SEO baseline and links on every affected URL. Investigate unexpected differences before moving on. Record the mobile and SEO checks beside the batch in the rollout ledger or Activity. If unrelated workflows or concurrent edits change the same page, rebase or defer the affected item. Only report changes actually verified live.

Pilot scope: review pages for Sphero BOLT, Sphero Mini, Ruko 18011, Eilik, Living.AI EMO, Loona and SenseRobot Chess Lite. The Robot Dog Toys guide has all six galleries and a single shelf cover; its buying links are unchanged. The four robot-dog review headers give the exact product image priority on mobile.
