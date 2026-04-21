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

    test('defaults to General focus when no objective has been selected', async ({ page }) => {
        await expect(page.getByRole('heading', { name: /General Focus/i })).toBeVisible({ timeout: 15000 });
        await expect(page.getByTestId('switch-focus-button')).toBeVisible();
    });

    test('opens focus modal with four focus options', async ({ page }) => {
        await page.getByTestId('switch-focus-button').click();
        const dialog = page.getByRole('dialog');
        await expect(dialog.getByRole('heading', { name: /Select Research Objective/i }).last()).toBeVisible({ timeout: 15000 });
        await expect(dialog.getByRole('heading', { name: /General Focus/i })).toBeVisible();
        await expect(dialog.getByRole('heading', { name: /Regulator Focus/i })).toBeVisible();
        await expect(dialog.getByRole('heading', { name: /Payer Focus/i })).toBeVisible();
        await expect(dialog.getByRole('heading', { name: /HCP Focus/i })).toBeVisible();
    });

    test('selecting Regulator focus updates the active objective in workbench', async ({ page }) => {
        await page.getByTestId('switch-focus-button').click();
        await page.getByRole('dialog').getByRole('heading', { name: /Regulator Focus/i }).click();
        await expect(page.getByText('Regulatory-Grade Design')).toBeVisible({ timeout: 15000 });
        await expect(page.getByRole('heading', { name: /Regulator Focus/i })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Active Strategic Objective')).toBeVisible({ timeout: 15000 });
    });
});
