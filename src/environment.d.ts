// Types for variables Next inlines into client bundles. Server code should import
// `env` from '@/lib/env' instead of reading process.env.
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_SITE_URL?: string
      NEXT_PUBLIC_TURNSTILE_SITE_KEY?: string
    }
  }
}

export {}
