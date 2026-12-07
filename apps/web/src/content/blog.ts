import data from './blog.json';
import type { ReviewMedia } from './review-media';

export interface BlogImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit?: string;
  creditUrl?: string;
}

export interface BlogPost {
  slug: string;
  headline: string;
  seoTitle: string;
  seo: { primary: string; supporting: string[]; intent: string; basis: string };
  description: string;
  category: string;
  published: string;
  updated?: string;
  image: BlogImage;
  sections: { id?: string; heading: string; paragraphs: string[] }[];
  media?: Omit<ReviewMedia, "gallery"> & { model: string; gallery: BlogImage[] };
  highlights?: { label: string; value: string }[];
  sources: { label: string; href: string }[];
  related: { label: string; href: string; description: string }[];
}

export const BLOG_PATH = '/blog/';
export const blogPath = (slug: string) => `${BLOG_PATH}${slug}/`;
export const BLOG_POSTS: readonly BlogPost[] = [...(data as BlogPost[])].sort((a,b) => b.published.localeCompare(a.published));
export const blogDate = (date: string) => new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

export const blogImages = (post: BlogPost): BlogImage[] => [post.image, ...(post.media?.gallery ?? [])];
