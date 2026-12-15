import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Accept ISO 8601 strings (preferred, quoted) or YAML dates.
const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString() : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/, {
    message: 'must be ISO 8601, e.g. "2025-01-12T09:00:00+01:00"',
  }),
);

const posts = defineCollection({
  // One independent Markdown/MDX file per article; sub-folders are allowed (e.g. posts/2025/…).
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      subtitle: z.string().optional(),
      description: z.string().default(''), // may be empty only while status is draft (see refine below)
      slug: z
        .string()
        .regex(/^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$/u, 'slug: letters, numbers and single hyphens only')
        .optional(),
      cover: image().optional(),
      coverAlt: z.string().default(''),
      author: z.string().optional(),
      publishedAt: isoDate,
      updatedAt: isoDate.optional(),
      category: z.string().default('General'),
      tags: z.array(z.string()).default([]),
      // draft: never public · scheduled: public once publishedAt has passed · published: public (once publishedAt has passed)
      status: z.enum(['draft', 'published', 'scheduled']).default('draft'),
      featured: z.boolean().default(false),
      comments: z.boolean().default(true), // set false to hide the comment box on one article
      lang: z.string().optional(), // e.g. "fa" → right-to-left article body
    }).refine((d) => d.status === 'draft' || d.description.trim().length > 0, {
      message: 'description is required unless status is "draft"',
      path: ['description'],
    }),
});

export const collections = { posts };
