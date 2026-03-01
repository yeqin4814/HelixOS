import { test, expect } from '@playwright/test';

/**
 * Evidence Center E2E Tests
 */
test.describe('Evidence Center', () => {
    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 1080 });

        // Initial visit to set domain
        await page.goto('/evidence-center');

        // Set persistence keys
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_evidence_mode', 'hcp');
        });

        // Navigate again to trigger mode-specific render
        await page.goto('/evidence-center');
        await page.waitForLoadState('networkidle');
    });

    test('should display Research Hub with Study Canvas', async ({ page }) => {
        await expect(page.getByText('Active Strategic Objective')).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('tab-canvas')).toBeVisible({ timeout: 20000 });
        await expect(page.getByText('Population', { exact: false })).toBeVisible({ timeout: 20000 });
    });

    test('should display AI Research Co-Pilot sidebar', async ({ page }) => {
        // Ensure sidebar is present
        await expect(page.getByText(/Helix Co-Pilot/i)).toBeVisible({ timeout: 20000 });
        // Check for greeting message
        await expect(page.getByTestId('ai-message').first()).toContainText(/Medical Evidence Mode/i, { timeout: 20000 });
    });

    test('should switch to Data Sandbox tab', async ({ page }) => {
        await page.getByTestId('tab-sandbox').click();
        await expect(page.getByTestId('analytics-title')).toBeVisible({ timeout: 20000 });
    });

    test('should switch to Protocol Library tab', async ({ page }) => {
        await page.getByTestId('tab-templates').click();
        await expect(page.getByTestId('library-title')).toBeVisible({ timeout: 20000 });
    });

    test('should show live data link in sidebar', async ({ page }) => {
        await expect(page.getByText('35,502')).toBeVisible({ timeout: 20000 });
    });
});
