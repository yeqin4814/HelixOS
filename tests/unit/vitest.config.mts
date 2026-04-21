
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        alias: {
            '@': path.resolve(__dirname, './'),
        },
        // Exclude Playwright e2e tests - they use a different runner
        exclude: [
            '**/node_modules/**',
            '**/tests/**',  // Playwright tests are in /tests/
            '**/e2e/**',
        ],
        // Only include unit tests in components, lib, etc.
        include: ['**/*.test.{ts,tsx}'],
        setupFiles: ['./vitest.setup.ts'],
    },
})
