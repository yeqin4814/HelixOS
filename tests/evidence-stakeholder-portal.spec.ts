import { test, expect } from '@playwright/test';

/**
 * Evidence Center - Stakeholder Portal (TDD)
 */
test.describe('Evidence Center - Stakeholder Portal (TDD)', () => {
    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 1080 });

        // Initial visit to set domain
        await page.goto('/evidence-center');

        // Set persistence keys
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.removeItem('helix_evidence_mode');
        });

        // Navigate again to trigger mode-specific render
        await page.goto('/evidence-center');
        await page.waitForLoadState('networkidle');
    });

    test('RED: Selector Portal when no mode is selected', async ({ page }) => {
        await expect(page.getByText(/Select Research Objective/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Regulator Focus/i)).toBeVisible();
    });

    test('RED: selecting Regulator Mode should transition to the TTE-specialized workspace', async ({ page }) => {
        await page.getByText(/Regulator Focus/i).first().click();
        await expect(page.getByText('Regulatory-Grade Design')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Active Strategic Objective')).toBeVisible();
    });

    test('RED: Regulator Mode should show TTE-specific agent roles', async ({ page }) => {
        await page.getByText(/Regulator Focus/i).first().click();
        // Wait for workspace to settle
        await expect(page.getByText('Regulatory-Grade Design')).toBeVisible({ timeout: 15000 });
        // Check for agent names in the sidebar
        await expect(page.getByText('Scribe').first()).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Analyst').first()).toBeVisible();
    });
});
