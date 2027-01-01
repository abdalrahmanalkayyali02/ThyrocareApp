import { z } from 'zod';

export const pageFields = {
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase letters, numbers and dashes').max(80).refine((slug) => slug !== 'search', 'This address is reserved'),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(400),
  body: z.string().max(60_000),
  coverImage: z.object({ url: z.url({ protocol: /^https$/ }), alt: z.string().trim().max(200) }).nullable(),
  order: z.number().int().min(0).max(1000),
  isPublished: z.boolean(),
};

export const createPageSchema = z.object(pageFields);

export type CreatePageDto = z.infer<typeof createPageSchema>;
