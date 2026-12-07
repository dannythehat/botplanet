import { blogImages, blogPath, type BlogPost } from '../content/blog';
import { SITE } from './site';
import { absUrl, imageObjectSchema, webPageSchema } from './seo';

export function blogPostSchema(post: BlogPost) {
  const path = blogPath(post.slug);
  const url = absUrl(path);
  const images = blogImages(post).map(image => ({
    ...imageObjectSchema({ path: image.src, caption: image.alt, width: image.width, height: image.height }),
    ...(image.credit ? { creditText: image.credit } : {}),
  }));
  const page = {
    ...webPageSchema({ path, name: post.headline, description: post.description }),
    primaryImageOfPage: { '@id': images[0]['@id'] },
  };
  const article = {
    '@type': 'NewsArticle',
    '@id': url + '#article',
    headline: post.headline,
    description: post.description,
    mainEntityOfPage: { '@id': page['@id'] },
    image: images.map(image => ({ '@id': image['@id'] })),
    datePublished: post.published,
    ...(post.updated ? { dateModified: post.updated } : {}),
    keywords: [post.seo.primary, ...post.seo.supporting],
    author: { '@type': 'Organization', name: SITE.name, url: absUrl('/about/') },
    publisher: { '@id': absUrl('/') + '#organization' },
  };
  const graph: [typeof page, typeof article, ...typeof images] = [page, article, ...images];
  return graph;
}
