import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BLOG_PATH, BLOG_POSTS, blogPath } from '../src/content/blog';
import { routeFor, sitemapRoutes } from '../src/content/routes';
import { breadcrumbsFor, resolveRedirect } from '../src/lib/routing';

describe('robot news publication', () => {
  it('opens the blog while retaining explicit legacy article redirects', () => {
    expect(resolveRedirect(BLOG_PATH)).toBeNull();
    expect(resolveRedirect('/blog')?.to).toBe(BLOG_PATH);
    expect(resolveRedirect('/blog/best-ai-pet-robots/')?.to).toBe('/robots/companion-robots/');
    expect(resolveRedirect('/blog/some-old-listicle/')).toBeNull();
    expect(routeFor(BLOG_PATH)?.indexable).toBe(true);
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
      expect(post.sections.length).toBeGreaterThan(0);
      expect(post.sources.length).toBeGreaterThan(0);
      expect(post.sources.every(l => l.href.startsWith('https://'))).toBe(true);
      expect(post.related.length).toBeGreaterThan(0);
      expect(post.related.every(l => l.href.startsWith('/') && !l.href.startsWith('//') && !resolveRedirect(l.href.split('#')[0]))).toBe(true);
    }
  });
});
