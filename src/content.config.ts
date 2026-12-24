import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const order = z.number().int().positive();

const experience = defineCollection({
  loader: file('src/data/experience.json'),
  schema: z.object({
    order,
    period: z.string(),
    role: z.string(),
    company: z.string(),
    current: z.boolean().default(false),
    description: z.string(),
  }),
});

const education = defineCollection({
  loader: file('src/data/education.json'),
  schema: z.object({
    order,
    period: z.string(),
    title: z.string(),
    place: z.string(),
  }),
});

const currentWork = defineCollection({
  loader: file('src/data/current-work.json'),
  schema: z.object({
    order,
    status: z.string(),
    inProduction: z.boolean().default(false),
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    project: reference('projects').optional(),
  }),
});

const projects = defineCollection({
  loader: file('src/data/projects.json'),
  schema: ({ image }) =>
    z.object({
      order,
      title: z.string(),
      featured: z.boolean().default(false),
      intro: z.string().optional(),
      description: z.string(),
      services: z.array(z.string()).default([]),
      screens: z.array(z.object({ src: image(), alt: z.string(), service: z.string().optional() })).default([]),
      mobileScreen: z.object({ src: image(), alt: z.string() }).optional(),
      image: z.object({ src: image(), alt: z.string() }).optional(),
      tags: z.array(z.string()),
      links: z.array(z.object({ label: z.string(), href: z.url() })),
    }),
});

const stack = defineCollection({
  loader: file('src/data/stack.json'),
  schema: z.object({
    order,
    title: z.string(),
    items: z.array(z.string()),
  }),
});

export const collections = { experience, education, currentWork, projects, stack };
