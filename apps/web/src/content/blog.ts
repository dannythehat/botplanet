import data from './blog.json';

export interface BlogPost {
  slug: string;
  headline: string;
  description: string;
  category: string;
  published: string;
  image: { src: string; alt: string; credit: string; creditUrl?: string };
  sections: { heading: string; paragraphs: string[] }[];
  sources: { label: string; href: string }[];
  related: { label: string; href: string; description: string }[];
}

export const BLOG_PATH = '/blog/';
export const blogPath = (slug: string) => `${BLOG_PATH}${slug}/`;
export const BLOG_POSTS: readonly BlogPost[] = [...(data as BlogPost[])].sort((a,b) => b.published.localeCompare(a.published));
export const blogDate = (date: string) => new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
