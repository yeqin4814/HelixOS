import { test, expect } from '@playwright/test';

test.describe('AI Registry Persona Visibility', () => {

    test('Objective Selector visibility for Business User', async ({ page, context }) => {
        await context.clearCookies();
        await page.goto('/ai/registry');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Should be visible
        await expect(page.getByText('Agentic Objective Selector')).toBeVisible({ timeout: 15000 });
        console.log("[VERIFICATION] Selector visible for Business User");
    });

    test('Objective Selector hidden for Admin', async ({ page, context }) => {
        await context.clearCookies();
        await page.goto('/ai/registry');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Should NOT be visible
        await expect(page.getByText('Agentic Objective Selector')).not.toBeVisible({ timeout: 5000 });
        console.log("[VERIFICATION] Selector hidden for Admin");
    });
});
