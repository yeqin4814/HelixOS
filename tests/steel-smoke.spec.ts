import { test, expect, chromium } from '@playwright/test';
import { getSteelBrowser, createSteelSession } from '../lib/steel';

test.describe('Steel Browser Remote Integration', () => {
    test('should connect and navigate to a clinical site', async () => {
        // 1. Create a session via the API (utility now handles URL rewriting)
        console.log('[Test] Creating specialized session...');
        const session = await createSteelSession({
            solveCaptcha: true
        });
        console.log(`[Test] Session ID: ${session.id}`);
        console.log(`[Test] Using WebSocket URL: ${session.websocketUrl}`);

        // 2. Connect via CDP using the session's websocketUrl
        const browser = await chromium.connectOverCDP(session.websocketUrl);
        
        // Use existing context/page from the session
        const context = browser.contexts()[0] || await browser.newContext();
        const page = await context.newPage();

        console.log('[Test] Navigating to ClinicalTrials.gov via Remote Steel Browser...');
        await page.goto('https://clinicaltrials.gov', { waitUntil: 'domcontentloaded' });
        
        const title = await page.title();
        console.log(`[Test] Page Title: ${title}`);
        
        expect(title).toContain('ClinicalTrials.gov');
        
        await browser.close();
    });

    test('should use the Playwright project config for Steel', async ({ page }) => {
        // This test uses the 'steel' project defined in playwright.config.ts
        console.log('[Test] Using Playwright Project Config for Steel...');
        await page.goto('https://www.medrxiv.org');
        
        const h1 = await page.textContent('h1');
        console.log(`[Test] medRxiv H1: ${h1}`);
        
        expect(h1).toBeTruthy();
    });
});
