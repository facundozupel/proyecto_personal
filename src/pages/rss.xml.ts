import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { enLista } from '../data/blog.js';
import type { APIContext } from 'astro';

export const prerender = true;

export async function GET(context: APIContext) {
  const posts = await getCollection('blog', enLista);

  const sortedPosts = posts.sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  return rss({
    title: 'Blog | Facundo Zupel - IA aplicada para empresas',
    description:
      'Artículos sobre automatización e IA aplicada para empresas.',
    site: context.site!.toString(),
    items: sortedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/blog/${post.id.replace(/\.md$/, '')}/`,
      categories: post.data.tags,
    })),
    customData: '<language>es</language>',
  });
}
