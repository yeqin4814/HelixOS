import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    alias: [
      // Order matters: more specific aliases must precede the catch-all '@'.
      // Mirrors tsconfig.json paths so component tests that transitively import
      // app route pages resolve the same way as the Next.js build.
      { find: '@helix/core-domain', replacement: path.resolve(__dirname, './packages/core/domain/src') },
      { find: '@helix/db', replacement: path.resolve(__dirname, './packages/core/db/src') },
      { find: '@helix/protocol', replacement: path.resolve(__dirname, './packages/domains/protocol/src') },
      { find: '@/hooks', replacement: path.resolve(__dirname, './lib/hooks') },
      { find: '@', replacement: path.resolve(__dirname, './') },
    ],
    include: [
      'tests/**/*.{test,spec}.{ts,tsx}',
      'lib/**/*.test.{ts,tsx}',
      // @helix/protocol domain package colocates its lifecycle tests in src/.
      'packages/domains/protocol/**/*.test.{ts,tsx}',
    ],
  },
})
