import { z } from 'zod';

export const searchPageSchema = z.object({
  q: z.string().trim().min(2).max(100),
  /** Limit results to one page. */
  topic: z.string().max(80).optional(),
});

export type SearchPageDto = z.infer<typeof searchPageSchema>;
