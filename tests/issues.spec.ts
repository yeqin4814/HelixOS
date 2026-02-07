import { test, expect } from '@playwright/test';

test.describe('Command Center - Issues Page', () => {
    test('should display issue log and severity cards', async ({ page }) => {
        // Navigate to issues page
        await page.goto('/command-center/issues');

        // Verify header/layout
        await expect(page.locator('h1')).toContainText('Executive Command Center');

        // Check for severity cards
        await expect(page.locator('text=Sev1 Incidents')).toBeVisible();
        await expect(page.locator('text=Open Issues')).toBeVisible();

        // Check for issue log table/list
        await expect(page.locator('text=Rapid Issue Triage')).toBeVisible();
    });
});
