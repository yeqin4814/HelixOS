import { test, expect } from '@playwright/test';

/**
 * Partnership Hub Ralph Loop
 * 
 * Verifies:
 * 1. Management Persona Access
 * 2. Vendor Selection & Radar Hydration
 * 3. Agentic Outreach Visibility
 */
test.describe('Partnership Hub Ralph Loop', () => {

    test('Management Persona -> Partnership Dashboard -> Agentic Outreach', async ({ page, context }) => {
        test.setTimeout(60000);

        // 1. Setup Management Persona
        await context.clearCookies();
        await page.goto('/management/partnerships');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'management_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // 2. Verify Hub Header
        await expect(page.getByRole('heading', { name: 'Data Partnership Hub' })).toBeVisible();

        // 3. Select a Vendor (e.g., EHR-Link Networks)
        const vendorHeading = page.getByRole('heading', { name: 'EHR-Link Networks' });
        await expect(vendorHeading).toBeVisible({ timeout: 15000 });
        const vendorCard = page.locator('div').filter({ has: vendorHeading }).locator('..').first();
        await vendorCard.click();

        // 4. Verify Radar Chart & Strategic Insights
        await expect(page.getByText('Partnership Readiness')).toBeVisible();
        await expect(page.getByText('Agentic Partnership Advisory')).toBeVisible();

        // 5. Verify Outreach & Engagement Panel (The new Agentic part)
        await expect(page.getByText('Outreach & Engagement')).toBeVisible();

        const outreachBtn = page.getByRole('button', { name: 'Consolidate Outreach' });
        await expect(outreachBtn).toBeVisible();

        // 6. Trigger Outreach (Mock interaction)
        // Note: In Helix OS demo, this triggers an alert. We can listen for dialog or just check button is enabled.
        await outreachBtn.click();

        console.log("[TEST] Partnership Ralph Loop verified successfully.");
    });
});
