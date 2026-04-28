import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    webServer: process.env.PLAYWRIGHT_TEST_BASE_URL ? undefined : {
        command: 'npm run dev',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
    },
    use: {
        baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000',
        trace: 'on-first-retry',
        storageState: './tests/.auth/storage-state.json',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'steel',
            use: {
                connectOptions: {
                    wsEndpoint: process.env.STEEL_CDP_URL || 'ws://100.102.193.58:9223',
                },
            },
        },
    ],
});
