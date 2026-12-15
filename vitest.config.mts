import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    projects: [
      {
        // Fast, no database. Runs in CI on every push.
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.test.{ts,tsx}'],
          env: {
            DATABASE_URI: 'postgres://test:test@localhost:5432/test',
            PAYLOAD_SECRET: 'unit-test-secret-not-used-anywhere',
            NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
            SITE_ENV: 'development',
            SITE_INDEXABLE: 'false',
            LOG_LEVEL: 'silent',
          },
        },
      },
      {
        // Uses the Payload Local API against the dev database from .env.
        extends: true,
        test: {
          name: 'int',
          environment: 'node',
          setupFiles: ['./vitest.setup.ts'],
          include: ['tests/int/**/*.int.spec.ts'],
        },
      },
    ],
  },
})
