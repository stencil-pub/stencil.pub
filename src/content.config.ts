import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const skillFrontmatter = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['skill', 'atom', 'report']),
  physics_domain: z.string(),
  status: z.enum(['draft', 'community-validated', 'iron-law']),
  contributors: z.array(z.string()).default([]),
  source_article: z.string().optional(),
  summary: z.string(),
  plugin_repo_path: z.string(),
  tags: z.array(z.string()).default([]),
  created: z.coerce.date(),
  updated: z.coerce.date().optional(),
});

export type SkillFrontmatter = z.infer<typeof skillFrontmatter>;

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    authors: z.array(z.string()),
    date: z.coerce.date(),
    dateLabel: z.string(),
    volume: z.number(),
    issue: z.number(),
    doi: z.string().optional(),
    abstract: z.string(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    readingTime: z.number(),
    ogImage: z.string().optional(),
    bibtex: z.string().optional(),
    citedSkills: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
  }),
});

export const collections = { articles };
