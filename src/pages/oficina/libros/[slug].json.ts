// Texto de cada libro de la repisa. Sale del mismo artículo del blog, así nunca quedan dos versiones.
import { getCollection, type CollectionEntry } from 'astro:content';
import { ARTICULOS, enLista } from '../../../data/blog.js';

export const prerender = true;

export async function getStaticPaths() {
  const posts = await getCollection('blog', enLista);
  return posts.map((post) => ({ params: { slug: post.id.replace(/\.md$/, '') }, props: { post } }));
}

export function GET({ props, params, site }: { props: { post: CollectionEntry<'blog'> }; params: { slug: string }; site: URL }) {
  const { post } = props;
  const html = (post as { rendered?: { html: string } }).rendered?.html;
  if (!html) throw new Error(`Sin HTML para el libro ${params.slug}`);
  const min = Math.max(1, Math.round(post.body.split(/\s+/).length / 200));
  const fecha = new Intl.DateTimeFormat('es-CL', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(post.data.date);
  // Un enlace a otro artículo de la repisa abre ese libro; los demás se abren aparte.
  const h = html.replace(/(<h\d) id="[^"]*"/g, '$1').replace(/<a href="\/blog\/([^"#/]+)"/g, (a, s) => (ARTICULOS.includes(s) ? `${a} data-libro="${s}"` : `${a} target="_blank"`)).replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
  const esencial = post.data.resumen ? `<h3>Lo esencial</h3><ul>${post.data.resumen.map((x) => `<li>${x}</li>`).join('')}</ul>` : '';
  return new Response(JSON.stringify({ t: post.data.title, d: post.data.description, k: `${fecha} · ${min} min de lectura`, e: esencial, h, u: new URL(`/blog/${params.slug}`, site).pathname }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
