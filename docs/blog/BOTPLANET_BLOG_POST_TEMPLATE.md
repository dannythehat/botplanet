# BotPlanet blog publishing template

Start with [the fill-in post](blog-post.template.json). Keep drafts outside `apps/web/src/content/blog.json`; adding a complete post there publishes it through the shared Blog template. Don't build a separate page for an update to an existing story.

## Before writing

- Decide the reader's question in one sentence. Pick **one specific US search phrase** to own and 2–4 natural supporting phrases. Check existing BotPlanet posts, reviews, guides and the keyword register for overlap. A news article answers what changed; the review owns the model buying verdict; the guide owns the broad “best” topic. If an existing URL already answers the same question, update it instead.
- Check current search results or Search Console/DataForSEO when available. Record what you checked and when in `seo.basis`. Never invent volume or difficulty. Use the main phrase naturally in the SEO title, introduction and an appropriate heading. Write for the reader, not to hit a density target.
- Use dated manufacturer documentation, an official campaign or other primary evidence. Verify the exact model and market. Separate prototype, preorder, shipping and available to buy. Date any price or availability claim. Do not write as if we tested a robot we have not.

## Post structure

1. **Headline and standfirst:** What happened and why a shopper should care. Write a descriptive SEO title and description, not promotional copy.
2. **Opening:** Answer the key question first. Then give the date and what is verified. For a product deep dive, explain how each feature is used, what is included and which limitation changes the buying decision. A short update can be short. Do not pad it.
3. **Images and demo:** Put an original, model-accurate hero at the top. Record its dimensions, factual alt text and credit. If useful exact-model photos exist, add 3–5 images that show different functions. Embed an exact-model action demo only when it adds something, and keep it click-to-play. Use local, optimised WebP with new filenames for replacements. The template supplies Article and ImageObject structured data, social preview and image sitemap entries.
4. **Internal links:** Add at least two distinct, relevant links to existing BotPlanet reviews or guides. Say why each is worth opening. Link back from two older relevant pages when they genuinely answer the same reader's follow-up; record retrofits in the existing internal-link register. Never put a review against its own canonical URL or make a reader click a generic link to reach a specific recommendation.
5. **Sources and buying status:** End with primary sources, useful comparisons and any material uncertainties. Do not add a retailer or affiliate link unless the exact product, destination and authorisation are verified.

## Publish checklist

- Run `npm run blog:check`, `npm test`, typecheck and the Astro build. Posts need distinct primary terms, local images with alt text and dimensions, source links and at least two internal destinations.
- Test on a phone and desktop: hero and gallery load, video does not load before play, no sideways scrolling, and internal links reach the exact live pages.
- After deployment, verify canonical and index policy, Article and ImageObject JSON-LD, actual image URLs, sitemap and incoming links. Preserve existing post URLs and original dates when revising. Set `updated` only for a material editorial change, not metadata housekeeping.
