import { test, expect } from '@playwright/test';

test.describe('Command Center - Scorecard Page', () => {
    test('should display value realization metrics', async ({ page }) => {
        // Navigate to scorecard page
        await page.goto('/command-center/scorecard');

        // Verify metrics
        await expect(page.locator('text=Risk Avoided')).toBeVisible();
        await expect(page.locator('text=Efficiency Gained')).toBeVisible();
        await expect(page.locator('text=Operational ROI')).toBeVisible();

        // Check for value realization tracker
        await expect(page.locator('text=Value Realization Tracker')).toBeVisible();
    });
});
