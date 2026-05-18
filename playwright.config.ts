import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

function resolveSystemChromeExecutable() {
    if (process.env.PLAYWRIGHT_CHROME_EXECUTABLE_PATH) {
        return process.env.PLAYWRIGHT_CHROME_EXECUTABLE_PATH;
    }

    const candidates = process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
        ]
        : process.platform === 'linux'
            ? [
                '/usr/bin/google-chrome',
                '/usr/bin/google-chrome-stable',
                '/snap/bin/chromium',
            ]
            : [];

    return candidates.find((candidate) => existsSync(candidate));
}

const systemChromeExecutable = resolveSystemChromeExecutable();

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
            use: {
                ...devices['Desktop Chrome'],
                launchOptions: systemChromeExecutable
                    ? { executablePath: systemChromeExecutable }
                    : undefined,
            },
        },
        ...(process.env.STEEL_CDP_URL
            ? [{
                name: 'steel',
                use: {
                    connectOptions: {
                        wsEndpoint: process.env.STEEL_CDP_URL,
                    },
                },
            }]
            : []),
    ],
});
