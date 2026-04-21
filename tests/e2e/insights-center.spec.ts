import { test, expect } from '@playwright/test';
import { execSync } from 'child_process';
import path from 'path';

test.describe('Insights Center - Category Tabs and Featured Stencils', () => {
    test.beforeEach(async ({ page, context }) => {
        // Clear state and inject local storage role auth
        await context.clearCookies();
        await page.goto('/insights');
        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');
    });

    test('US-001: Default tab should be Clinical Development with its stencils', async ({ page }) => {
        // Verify default zone is highlighted (via the ring class)
        const clinicalZoneCard = page.locator('text=Clinical Development').locator('..');
        // Not perfectly asserting the class depending on layout, but we can assert the featured text

        await expect(page.locator('h2:has-text("Featured Stencils: Clinical Development")')).toBeVisible();

        // Verify Clinical Development stencils are present
        await expect(page.locator('text=Synthetic Control Arm Estimator')).toBeVisible();
        await expect(page.locator('text=Cohort Feasibility & Recruitment Heatmap')).toBeVisible();
        await expect(page.locator('text=Disease Progression Trajectory')).toBeVisible();

        // Verify a stencil from another zone is NOT present
        await expect(page.locator('text=Unmet Need / Treatment Gap Analyzer')).not.toBeVisible();
    });

    test('US-002: Clicking Medical Affairs tab updates the featured stencils', async ({ page }) => {
        // Click Medical Affairs zone card
        await page.click('text=Medical Affairs');

        // Verify header updated
        await expect(page.locator('h2:has-text("Featured Stencils: Medical Affairs")')).toBeVisible();

        // Verify Medical Affairs stencils are present
        await expect(page.locator('text=Unmet Need / Treatment Gap Analyzer')).toBeVisible();
        await expect(page.locator('text=Longitudinal Safety Signal Detector')).toBeVisible();

        // Verify Clinical stencils are gone
        await expect(page.locator('text=Synthetic Control Arm Estimator')).not.toBeVisible();
    });

    test('US-003: Clicking Market Access tab updates the featured stencils', async ({ page }) => {
        await page.click('text=Market Access');

        await expect(page.locator('h2:has-text("Featured Stencils: Market Access")')).toBeVisible();
        await expect(page.locator('text=Comparative Effectiveness Analyzer')).toBeVisible();
        await expect(page.locator('text=Budget Impact Simulator')).toBeVisible();
    });

    test('US-004: Clicking Commercial Insights tab updates the featured stencils', async ({ page }) => {
        await page.click('text=Commercial Insights');

        await expect(page.locator('h2:has-text("Featured Stencils: Commercial Insights")')).toBeVisible();
        await expect(page.locator('text=Patient Journey Drop-off Analyzer')).toBeVisible();
        await expect(page.locator('text=Market Share & Source of Business')).toBeVisible();
    });
});
