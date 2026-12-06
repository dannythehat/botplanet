import { z } from "zod";

const path = z.string().regex(/^\/(?!\/)[a-z0-9/-]*\/$/);
const url = z.string().url().refine((value) => value.startsWith("https://"));
const figure = z.object({ src: z.string().min(1), alt: z.string().min(1), caption: z.string().min(1) });
const link = z.object({ label: z.string().min(1), href: url });
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const buyingGuideSchema = z.object({
  path, title: z.string().min(1), seoTitle: z.string().min(1).max(65),
  description: z.string().min(70).max(160), eyebrow: z.string().min(1), intro: z.string().min(1),
  published: date, updated: date, hero: figure.extend({ mobile: z.string().min(1) }),
  picks: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]+$/), name: z.string().min(1), badge: z.string().min(1),
    moves: z.string().min(1), game: z.string().min(1), play: z.string().min(1),
    summary: z.string().min(1), tradeoff: z.string().min(1),
    image: figure.optional(),
    gallery: z.array(figure.pick({ src: true, alt: true })).min(2).max(6).optional(),
    video: z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: z.string().min(1), vertical: z.boolean().optional() }).optional(),
    review: path.optional(), sources: z.array(link).min(1),
  })).min(3).refine((items) => new Set(items.map((item) => item.id)).size === items.length, "Duplicate product IDs"),
  checks: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) })).min(3),
  beyond: z.array(z.object({ title: z.string().min(1), body: z.string().min(1), link })).optional(),
  faq: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })).min(2),
  related: z.array(z.object({ label: z.string().min(1), href: path })).min(5),
});
export type BuyingGuide = z.infer<typeof buyingGuideSchema>;
