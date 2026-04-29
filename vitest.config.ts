import { defineConfig } from 'vitest/config'
import path from 'path'
import react from '@vitejs/plugin-react'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    alias: {
      '@': path.resolve(__dirname, './'),
      '@helix/core-domain': path.resolve(__dirname, './packages/core/domain/src'),
      '@helix/db': path.resolve(__dirname, './packages/core/db/src'),
    },
    include: ['tests/**/*.{test,spec}.{ts,tsx}', 'lib/**/*.test.{ts,tsx}'],
  },
})
