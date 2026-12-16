import { z } from 'zod';

// `SMTP_USER=` in .env arrives as an empty string and means "not set".
const optionalText = z
  .string()
  .optional()
  .transform((value) => value || undefined);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    WEB_ORIGIN: z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin),
    TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'silent']).default('info'),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(14),
    SMTP_HOST: z.string().min(1),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535),
    SMTP_SECURE: z.stringbool().default(false),
    SMTP_USER: optionalText,
    SMTP_PASSWORD: optionalText,
    MAIL_FROM: z.string().min(3),
    ANTHROPIC_API_KEY: optionalText,
    GEMINI_API_KEY: optionalText,
    /** Vercel sends it when it calls GET /api/v1/cron. Without it there is no such address. */
    CRON_SECRET: optionalText.pipe(z.string().min(16).optional()),
    AIRA_DAILY_MESSAGES: z.coerce.number().int().min(1).max(1000).default(30),
    AIRA_DAILY_TOTAL: z.coerce.number().int().min(1).max(1_000_000).default(500),
  })
  .refine((env) => Boolean(env.SMTP_USER) === Boolean(env.SMTP_PASSWORD), {
    message: 'Set both SMTP_USER and SMTP_PASSWORD, or neither.',
    path: ['SMTP_USER'],
  });

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  // Names and reasons only: values may be secrets.
  const problems = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
  throw new Error(`Invalid environment variables:\n${problems.join('\n')}`);
}
