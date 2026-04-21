
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        alias: {
            '@': path.resolve(__dirname, '../../'),
            '@helix/plugins': path.resolve(__dirname, '../../packages/core/plugins/src/index.ts'),
            '@helix/ui': path.resolve(__dirname, '../../packages/core/ui/src/index.ts'),
            '@helix/db': path.resolve(__dirname, '../../packages/core/db/src/index.ts'),
            '@helix/auth': path.resolve(__dirname, '../../packages/core/auth/src/index.ts'),
            '@helix/shell': path.resolve(__dirname, '../../packages/core/shell/src/index.ts'),
            '@helix/api': path.resolve(__dirname, '../../packages/core/api/src/index.ts'),
            '@helix/agents': path.resolve(__dirname, '../../packages/core/agents/src/index.ts'),
            '@helix/resilience': path.resolve(__dirname, '../../packages/core/resilience/src/index.ts'),
            '@helix/events': path.resolve(__dirname, '../../packages/core/events/src/index.ts'),
            '@helix/tenant': path.resolve(__dirname, '../../packages/core/tenant/src/index.ts'),
            '@helix/export': path.resolve(__dirname, '../../packages/core/export/src/index.ts'),
            '@helix/customer-builder': path.resolve(__dirname, '../../packages/tools/customer-builder/src/index.ts'),
        },

        // Exclude Playwright e2e tests - they use a different runner
        exclude: [
            '**/node_modules/**',
            '**/tests/**',  // Playwright tests are in /tests/
            '**/e2e/**',
            '**/.worktrees/**',
            '**/worktrees/**',
        ],
        // Only include unit tests in components, lib, etc.
        include: ['**/*.test.{ts,tsx}'],
        setupFiles: ['./vitest.setup.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            reportsDirectory: './coverage',
            thresholds: {
                lines: 60,
                functions: 60,
                branches: 60,
                statements: 60,
            },
            include: ['lib/**/*.ts', 'app/**/*.ts', 'app/**/*.tsx'],
            exclude: [
                'node_modules/**',
                '**/*.test.*',
                '**/*.spec.*',
                '**/types.ts',
                'lib/db/mock.ts',
            ],
        },
    },
})
