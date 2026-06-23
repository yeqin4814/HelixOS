import { test, expect } from '@playwright/test';

/**
 * Data Strategy launcher (formerly Partnership Hub).
 *
 * Stage B refactor: the route is now an intent launcher. The vendor dashboard
 * is a `?tool=board` preview, no longer the default render. This test verifies
 * the launcher front door + navigation into the board tool.
 */
test.describe('Data Strategy Launcher', () => {

    test('Launcher front door -> Board tool -> Leaderboard + Advisory', async ({ page, context }) => {
        test.setTimeout(60000);

        // Enable console logging
        page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));

        // 0. Set Management Role
        console.log("[TEST] Setting Management role...");
        // Disable the LLM residency heartbeat (BackgroundWarmer). Its warm
        // server actions take 48-59s and otherwise prevent `networkidle` from
        // ever settling. addInitScript re-applies the flag on every reload,
        // surviving the localStorage.clear() below.
        await page.addInitScript(() => {
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });
        await context.clearCookies();
        await page.goto('/data-strategy');

        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem('helix_demo_role', 'management');
            localStorage.setItem('helix_session_unlocked', 'true');
        });

        console.log("[TEST] Reloading page to apply Management persona...");
        await page.reload();
        await page.waitForLoadState('networkidle');

        // 1. Verify launcher front door (intent textarea + context stat pills)
        console.log("[TEST] Verifying launcher front door...");
        try {
            await expect(page.locator('h1')).toContainText('What data needs should we work on today?', { timeout: 15000 });
            await expect(page.getByText('Active Partners')).toBeVisible({ timeout: 15000 });
            await expect(page.locator('#data-council-intent')).toBeVisible();
        } catch (e) {
            await page.screenshot({ path: 'tests/failure-partnership-hub.png' });
            const content = await page.content();
            console.log("[DEBUG] HTML Content Snippet:", content.slice(0, 1000));
            throw e;
        }

        // 2. Open the Board tool via URL-backed state (?tool=board)
        console.log("[TEST] Opening Board tool...");
        await page.goto('/data-strategy?tool=board');
        await page.waitForLoadState('networkidle');

        // 3. Verify the vendor leaderboard mounts
        console.log("[TEST] Verifying Vendor Leaderboard...");
        await expect(page.getByText('Data Provider Leaderboard')).toBeVisible({ timeout: 15000 });
        const vendorCards = page.locator('div').filter({ hasText: /Optimal|Growing|At-Risk/i });
        const count = await vendorCards.count();
        console.log(`[TEST] Found ${count} vendor cards.`);
        expect(count).toBeGreaterThanOrEqual(3);

        // 4. Verify the advisory panel (radar + agentic actions)
        console.log("[TEST] Verifying Advisory Panel...");
        await expect(page.getByText('Partnership Readiness', { exact: false })).toBeVisible();
        await expect(page.getByText('Outreach & Engagement')).toBeVisible();

        console.log("[TEST] Data Strategy Launcher verification successful.");
    });
});
