import { z } from 'zod';
import { pageFields } from './create-page.dto.js';

export const updatePageSchema = z.object({
  ...pageFields,
  /** Version the editor loaded; a newer one on the server is a 409. */
  version: z.number().int().min(0),
});

export type UpdatePageDto = z.infer<typeof updatePageSchema>;
