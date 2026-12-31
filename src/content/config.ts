import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string().default('Facundo Zupel'),
    date: z.coerce.date(),
    readTime: z.string().optional(),
    image: z.string().optional(),
    tags: z.array(z.string()).optional(),
    // Lo esencial del artículo, en 3 frases. Se muestra antes del texto.
    resumen: z.array(z.string()).optional(),
    youtubeId: z.string().optional(),
    draft: z.boolean().default(false),
    category: z.enum(['ia-en-seo', 'todo-sobre-seo']).default('todo-sobre-seo'),
    robots: z.string().optional(),
  }),
});

export const collections = { blog };
