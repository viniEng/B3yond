// src/core/config/env.ts
import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),

  API_ORIGIN: z.string().url(),
  APP_ORIGIN: z.string().url(),
  MISSKEY_ORIGIN: z.string().url(),
  MISSKEY_PUBLIC_ORIGIN: z.string().url(),
  MISSKEY_API_BASE_INTERNAL: z.string().url().optional(),

  JWT_SECRET: z.string().min(32).transform((s) => s.trim()),

  MIAPP_NAME: z.string().min(1),
  MIAPP_ICON: z.string().optional().transform((v) => (v && v.trim().length > 0 ? v.trim() : undefined)),
  MIAPP_PERMISSIONS: z.preprocess((val) => {
    if (typeof val === 'string') {
      return val.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return val;
  }, z.array(z.string()).default([])),

  MISSKEY_ADMIN_TOKEN: z.string().min(1).transform((s) => s.trim()),
  ADMIN_API_KEY: z.string().min(1).transform((s) => s.trim()),

  POSTGRES_HOST: z.string(),
  POSTGRES_PORT: z.coerce.number().default(5432),
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
  POSTGRES_DB: z.string(),

  SEQUELIZE_LOGGING: z.coerce.boolean().default(false),
});

export type Env = z.infer<typeof EnvSchema>;
export const env: Env = (() => {
  const parsed = EnvSchema.parse(process.env);
  // fallback pro interno
  if (!parsed.MISSKEY_API_BASE_INTERNAL) {
    (parsed as any).MISSKEY_API_BASE_INTERNAL = parsed.MISSKEY_ORIGIN;
  }
  return parsed;
})();
