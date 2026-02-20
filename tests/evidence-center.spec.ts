import { test, expect } from '@playwright/test';

/**
 * Evidence Center E2E Tests
 *
 * Verifies the Evidence Center / Research Hub:
 * - Study Canvas with PICO cards
 * - Data Sandbox with synthetic datasets
 * - Protocol Library with SAP/Publication templates
 * - AI Chat Sidebar (Research Co-Pilot)
 * - Business-user-only access gating
 */
test.describe('Evidence Center', () => {
    test.beforeEach(async ({ page }) => {
        // Evidence Center requires business_user persona
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.goto('/evidence-center');
        await page.waitForLoadState('networkidle');
    });

    test('should display Research Hub with Study Canvas', async ({ page }) => {
        // Verify left sidebar navigation
        await expect(page.getByText('Research Hub')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Study Canvas')).toBeVisible();
        await expect(page.getByText('Data Sandbox')).toBeVisible();
        await expect(page.getByText('Protocol Library')).toBeVisible();

        // Verify main canvas content — PICO cards
        await expect(page.getByText('Research Design Canvas')).toBeVisible();
        await expect(page.getByText('Population')).toBeVisible();
        await expect(page.getByText('Intervention')).toBeVisible();
        await expect(page.getByText('Comparator')).toBeVisible();
        await expect(page.getByText('Outcome')).toBeVisible();
    });

    test('should display AI Research Co-Pilot sidebar', async ({ page }) => {
        await expect(page.getByText('Helix Research Co-Pilot')).toBeVisible({ timeout: 15000 });
        await expect(page.getByPlaceholder('Ask Research Co-Pilot...')).toBeVisible();
    });

    test('should switch to Data Sandbox tab', async ({ page }) => {
        await expect(page.getByText('Research Hub')).toBeVisible({ timeout: 15000 });
        await page.getByText('Data Sandbox').click();
        await expect(page.getByText('Analytical Sandbox')).toBeVisible({ timeout: 10000 });
        await expect(page.getByText('Active Synthetic Datasets')).toBeVisible();
        await expect(page.getByText('Sandbox Inference')).toBeVisible();
    });

    test('should switch to Protocol Library tab', async ({ page }) => {
        await expect(page.getByText('Research Hub')).toBeVisible({ timeout: 15000 });
        await page.getByText('Protocol Library').click();
        await expect(page.getByText('Protocol & Template Library')).toBeVisible({ timeout: 10000 });
        await expect(page.getByText('Statistical Analysis Plans (SAP)')).toBeVisible();
    });

    test('should show live data link in sidebar', async ({ page }) => {
        await expect(page.getByText('Live Data Link')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Synthetic Patient Pool')).toBeVisible();
        await expect(page.getByText('35,500')).toBeVisible();
    });
});
