/**
 * Validated environment variables: the single source of truth for config.
 *
 * Parsed once when this module is first imported (payload.config.ts and next.config.ts
 * import it), so a missing or malformed variable crashes the app at boot with a clear
 * message instead of failing later at runtime.
 *
 * Server-side only. Client code reads `process.env.NEXT_PUBLIC_*` directly (Next inlines it).
 * When you add a variable here, add it to `.env.example` too.
 */
import { z } from 'zod'

/** Treat `FOO=` (empty) in .env files as "not set". */
const optional = z.preprocess((v) => (v === '' ? undefined : v), z.string().optional())

const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true')

const urlWithoutTrailingSlash = z
  .url()
  .refine((v) => !v.endsWith('/'), { message: 'must not end with a slash' })

export const envSchema = z
  .object({
    // Required
    DATABASE_URI: z
      .string()
      .regex(/^postgres(ql)?:\/\//, { message: 'must be a postgres:// connection string' }),
    PAYLOAD_SECRET: z.string().min(16, { message: 'must be at least 16 characters' }),
    NEXT_PUBLIC_SITE_URL: urlWithoutTrailingSlash,
    SITE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    SITE_INDEXABLE: booleanString,
    /** Password for the sample editor created by `pnpm seed` (development only). */
    SEED_EDITOR_PASSWORD: optional,
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).optional(),

    // Template features (draft preview, scheduled publish jobs)
    PREVIEW_SECRET: optional,
    CRON_SECRET: optional,

    // Optional, feature-flagged. A feature is off when its variables are missing.
    R2_ACCOUNT_ID: optional,
    R2_ACCESS_KEY_ID: optional,
    R2_SECRET_ACCESS_KEY: optional,
    R2_BUCKET: optional,
    R2_PUBLIC_URL: optional,
    TELEGRAM_BOT_TOKEN: optional,
    TELEGRAM_CHAT_ID: optional,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: optional,
    TURNSTILE_SECRET_KEY: optional,
    ANTHROPIC_API_KEY: optional,
    VIETQR_BANK_BIN: optional,
    VIETQR_ACCOUNT_NO: optional,
    VIETQR_ACCOUNT_NAME: optional,
    /** `user:password` for HTTP Basic Auth on staging. */
    STAGING_BASIC_AUTH: z.preprocess(
      (v) => (v === '' ? undefined : v),
      z
        .string()
        .regex(/^[^:]+:.+$/, { message: 'must look like user:password' })
        .optional(),
    ),
  })
  .superRefine((env, ctx) => {
    if (env.SITE_ENV === 'staging' && !env.STAGING_BASIC_AUTH) {
      ctx.addIssue({
        code: 'custom',
        path: ['STAGING_BASIC_AUTH'],
        message: 'is required when SITE_ENV=staging',
      })
    }
    if (env.SITE_ENV !== 'production' && env.SITE_INDEXABLE) {
      ctx.addIssue({
        code: 'custom',
        path: ['SITE_INDEXABLE'],
        message: 'can only be true when SITE_ENV=production',
      })
    }
  })

export type Env = z.infer<typeof envSchema>

export class EnvValidationError extends Error {
  constructor(public issues: string[]) {
    super(`Invalid environment variables:\n${issues.map((i) => `  - ${i}`).join('\n')}`)
    this.name = 'EnvValidationError'
  }
}

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source)
  if (!result.success) {
    throw new EnvValidationError(
      result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'} ${issue.message}`),
    )
  }
  return result.data
}

if (typeof window !== 'undefined') {
  throw new Error('src/lib/env.ts is server-only. Use process.env.NEXT_PUBLIC_* in client code.')
}

export const env: Env = parseEnv(process.env)

/** Feature flags derived from which optional variables are set. */
export const features = {
  r2Storage: Boolean(
    env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET,
  ),
  telegram: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
  turnstile: Boolean(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY),
  ai: Boolean(env.ANTHROPIC_API_KEY),
  vietqr: Boolean(env.VIETQR_BANK_BIN && env.VIETQR_ACCOUNT_NO && env.VIETQR_ACCOUNT_NAME),
} as const
