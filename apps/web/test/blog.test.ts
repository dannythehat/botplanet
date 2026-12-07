import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BLOG_PATH, BLOG_POSTS, blogImages, blogPath } from '../src/content/blog';
import { routeFor, sitemapRoutes } from '../src/content/routes';
import { KEYWORD_REGISTER } from '../src/content/seo/keyword-register';
import { blogPostSchema } from '../src/lib/blog-schema';
import { breadcrumbsFor, resolveRedirect } from '../src/lib/routing';

const normaliseTerm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

describe('robot news publication', () => {
  it('opens the blog while retaining explicit legacy article redirects', () => {
    expect(resolveRedirect(BLOG_PATH)).toBeNull();
    expect(resolveRedirect('/blog')?.to).toBe(BLOG_PATH);
    expect(resolveRedirect('/blog/best-ai-pet-robots/')?.to).toBe('/robots/companion-robots/');
    expect(resolveRedirect('/blog/some-old-listicle/')).toBeNull();
    expect(routeFor(BLOG_PATH)?.indexable).toBe(true);
  });
  it('assigns a distinct primary search term without taking a review or guide term', () => {
    const terms = new Set<string>();
    const nonBlogOwners = new Set(KEYWORD_REGISTER.filter(entry => !entry.path.startsWith(BLOG_PATH) && !entry.notRanking)
      .map(entry => normaliseTerm(entry.primary.term)));
    for (const post of BLOG_POSTS) {
      const term = normaliseTerm(post.seo.primary);
      expect(term.split(' ').length, post.slug).toBeGreaterThan(1);
      expect(terms.has(term), post.slug).toBe(false);
      expect(nonBlogOwners.has(term), post.slug).toBe(false);
      terms.add(term);
      expect(normaliseTerm(post.seoTitle), post.slug).toContain(term);
      expect(post.seoTitle.length).toBeLessThanOrEqual(60);
      expect(post.description.length).toBeGreaterThanOrEqual(70);
      expect(post.description.length).toBeLessThanOrEqual(160);
      expect(post.seo.intent.trim()).not.toBe('');
      expect(post.seo.basis.trim()).not.toBe('');
      expect(post.seo.supporting.length).toBeGreaterThanOrEqual(2);
      expect(post.seo.supporting.length).toBeLessThanOrEqual(4);
      const support = post.seo.supporting.map(normaliseTerm);
      expect(support.every(Boolean)).toBe(true);
      expect(new Set([term, ...support]).size).toBe(support.length + 1);
    }
  });
  it('ties the article and page to every displayed, credited image', () => {
    for (const post of BLOG_POSTS) {
      const [page, article, ...images] = blogPostSchema(post);
      const photos = blogImages(post);
      expect(article['@type']).toBe('NewsArticle');
      expect(article.mainEntityOfPage).toEqual({ '@id': page['@id'] });
      expect(page.primaryImageOfPage).toEqual({ '@id': images[0]['@id'] });
      expect(article.image).toEqual(images.map(image => ({ '@id': image['@id'] })));
      expect(article.datePublished).toBe(post.published);
      expect(article.keywords[0]).toBe(post.seo.primary);
      expect(images.length).toBe(photos.length);
      expect(post.image.credit?.trim()).toBeTruthy();
      for (const [i, photo] of photos.entries()) {
        expect(Number.isInteger(photo.width) && photo.width > 0).toBe(true);
        expect(Number.isInteger(photo.height) && photo.height > 0).toBe(true);
        expect(images[i]).toMatchObject({
          '@type': 'ImageObject',
          contentUrl: 'https://botplanet.io' + photo.src,
          width: photo.width,
          height: photo.height,
          caption: photo.alt,
        });
      }
    }
  });
  it('adds only canonical dated articles with cover art, sources and internal links', () => {
    expect(BLOG_POSTS.length).toBeGreaterThan(0);
    expect(new Set(BLOG_POSTS.map(p => p.slug)).size).toBe(BLOG_POSTS.length);
    const sitemap = new Set(sitemapRoutes().map(r => r.path));
    expect(sitemap.has(BLOG_PATH)).toBe(true);
    for (const post of BLOG_POSTS) {
      const path = blogPath(post.slug);
      expect(post.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(post.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(resolveRedirect(path)).toBeNull();
      expect(sitemap.has(path)).toBe(true);
      expect(breadcrumbsFor(path).some(c => c.path === BLOG_PATH)).toBe(true);
      expect(post.image.src).toMatch(/^\/media\/blog\/[a-z0-9-]+\.webp$/);
      expect(existsSync(new URL('../public' + post.image.src, import.meta.url))).toBe(true);
      expect(post.image.alt.trim()).not.toBe('');
      if (post.updated) {
        expect(post.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(post.updated >= post.published).toBe(true);
      }
      const ids = post.sections.flatMap(section => section.id ? [section.id] : []);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.every(id => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true);
      if (post.media) {
        expect(post.media.gallery.length).toBeGreaterThanOrEqual(3);
        expect(new Set(post.media.gallery.map(p => p.src)).size).toBe(post.media.gallery.length);
        for (const photo of post.media.gallery) {
          expect(photo.src).toMatch(/^\/media\/blog\//);
          expect(existsSync(new URL('../public' + photo.src, import.meta.url))).toBe(true);
          expect(photo.alt.trim()).not.toBe('');
        }
        if (post.media.video) expect(post.media.video.id).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      }

      expect(post.sections.length).toBeGreaterThan(0);
      expect(post.sources.length).toBeGreaterThan(0);
      expect(post.sources.every(l => l.href.startsWith('https://'))).toBe(true);
      expect(post.related.length).toBeGreaterThanOrEqual(2);
      expect(new Set(post.related.map(link => link.href.split('#')[0])).size).toBe(post.related.length);
      expect(post.related.every(link => link.href.split('#')[0] !== path && link.description.trim().length > 0)).toBe(true);
      expect(post.related.every(l => l.href.startsWith('/') && !l.href.startsWith('//') && !resolveRedirect(l.href.split('#')[0]))).toBe(true);
    }
  });
});
