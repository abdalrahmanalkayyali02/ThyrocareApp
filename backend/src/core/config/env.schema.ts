import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  DB_NOSQL: z.string().startsWith('mongodb'),
  JWT_SECRET: z.string().min(32),
  CLOUDINARY_URL: z.string().startsWith('cloudinary://').optional(),
  CORS_ORIGIN: z.string().default('http://localhost:4200'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
});

export type Env = z.infer<typeof envSchema>;

export const validateEnv = (raw: Record<string, unknown>) => ({
  ...raw,
  ...envSchema.parse(raw),
});
