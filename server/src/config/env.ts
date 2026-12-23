import { z } from 'zod';

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(value => value || undefined, schema.optional());

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGO_URI: z.string().startsWith('mongodb'),
  CLIENT_URL: z.url(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z
    .string()
    .regex(/^\d+[smhd]$/)
    .default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  INVITE_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  BREVO_API_KEY: optional(z.string()),
  MAIL_FROM: optional(z.email()),
});

const parsed = envSchema.safeParse({
  ...process.env,
  CLIENT_URL: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL,
});

if (!parsed.success) {
  console.error('Invalid environment variables:');
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const ENV = parsed.data;
