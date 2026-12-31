// @ts-check
import { defineConfig } from 'astro/config';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'url';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';

import { ARTICULOS, CASOS } from './src/data/blog.js';

// Artículos guardados pero sin publicar: su dirección lleva al blog mientras tanto.
const ocultos = Object.fromEntries(
  readdirSync(new URL('./src/content/blog', import.meta.url))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.slice(0, -3))
    .filter((s) => ![...ARTICULOS, ...CASOS].includes(s))
    .map((s) => [`/blog/${s}`, { status: /** @type {const} */ (302), destination: '/blog' }])
);

// Un enlace a un artículo oculto terminaría en la lista del blog: queda solo su texto. Vuelve solo al publicarlo.
const sinEnlacesOcultos = () => {
  const limpia = (n) => {
    if (!n.children) return;
    n.children.forEach(limpia);
    n.children = n.children.flatMap((c) =>
      c.tagName === 'a' && String(c.properties?.href).split(/[#?]/)[0].replace(/\/$/, '') in ocultos ? c.children : [c]
    );
  };
  return limpia;
};

// https://astro.build/config
export default defineConfig({
  // Site URL (required for schema markup and canonical URLs)
  site: 'https://facundogrowth.com',
  trailingSlash: 'never',

  redirects: {
    ...ocultos,
    '/blog/caso-exito-endado-seo': '/blog/caso-exit-seo-recambios-auto',
    '/blog/consultor-seo-para-pymes': '/',
    '/consultor-seo-chile': '/',
    '/seo-ecommerce': '/',
  },

  // Server mode: pages opt-in to prerender (static), API routes are server-rendered
  output: 'server',
  adapter: vercel(),

  markdown: { rehypePlugins: [sinEnlacesOcultos] },

  integrations: [react(), sitemap()],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@/components': fileURLToPath(new URL('./src/components', import.meta.url)),
        '@/layouts': fileURLToPath(new URL('./src/layouts', import.meta.url)),
        '@/pages': fileURLToPath(new URL('./src/pages', import.meta.url)),
        '@/styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
        '@/utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
        '@/types': fileURLToPath(new URL('./src/types', import.meta.url)),
      },
    },
  },
});