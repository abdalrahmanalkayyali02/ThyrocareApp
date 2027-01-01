import { z } from 'zod';
import { THEMES } from '../setting.defaults.js';

const optionalUrl = (protocol: RegExp) => z.union([z.literal(''), z.url({ protocol }).max(500)]);

export const updateSettingSchema = z.object({
  siteName: z.string().trim().min(1).max(60),
  logoUrl: optionalUrl(/^https$/),
  theme: z.enum(THEMES),
  siteUrl: optionalUrl(/^https?$/),
  showQr: z.boolean(),
  heroBadge: z.string().trim().max(60),
  warningTitle: z.string().trim().min(1).max(80),
  warningText: z.string().trim().min(1).max(200),
  // Required: a medical site should not lose its disclaimer by accident.
  disclaimer: z.string().trim().min(20).max(600),
  version: z.number().int().min(0),
});

export type UpdateSettingDto = z.infer<typeof updateSettingSchema>;
