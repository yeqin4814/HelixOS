import { test, expect } from '@playwright/test';

test.describe('Partnership Hub Strategic Loop', () => {

    test('Executive Summary -> Radar Analysis -> TA Gaps -> Ecosystem', async ({ page, context }) => {
        test.setTimeout(60000);

        // Enable console logging
        page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));

        // 0. Set Management Role
        console.log("[TEST] Setting Management role...");
        await context.clearCookies();
        await page.goto('/management/partnerships');

        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem('helix_demo_role', 'management');
            localStorage.setItem('helix_session_unlocked', 'true');
        });

        console.log("[TEST] Reloading page to apply Management persona...");
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Debug: Print page title and first few headings
        const title = await page.title();
        const h1s = await page.locator('h1').allTextContents();
        console.log(`[DEBUG] Page Title: ${title}`);
        console.log(`[DEBUG] H1 Headings: ${h1s.join(', ')}`);

        // 1. Verify Strategic Visibility
        console.log("[TEST] Verifying Strategic Header...");
        try {
            await expect(page.locator('h1')).toContainText('Data Partnership Hub', { timeout: 15000 });
            await expect(page.getByText('Active Partners')).toBeVisible({ timeout: 15000 });
        } catch (e) {
            await page.screenshot({ path: 'tests/failure-partnership-hub.png' });
            const content = await page.content();
            console.log("[DEBUG] HTML Content Snippet:", content.slice(0, 1000));
            throw e;
        }

        // 2. Verify Vendor Performance Board
        console.log("[TEST] Verifying Vendor List...");
        await expect(page.getByText('Partnership Performance Board')).toBeVisible();
        const vendorCards = page.locator('div.border').filter({ hasText: /Optimal|Growing|At-Risk/i });
        const count = await vendorCards.count();
        console.log(`[TEST] Found ${count} vendor cards.`);
        expect(count).toBeGreaterThanOrEqual(3);

        // 3. Verify Radar Visibility
        console.log("[TEST] Verifying Radar Chart...");
        await expect(page.getByText('Partnership Readiness', { exact: false })).toBeVisible();

        // 4. Verify TA Data Gaps
        console.log("[TEST] Verifying TA Data Gaps Panel...");
        await expect(page.getByText('Therapeutic Area Data Gaps')).toBeVisible();

        console.log("[TEST] Partnership Hub Ralph Loop Verification Successful.");
    });
});
