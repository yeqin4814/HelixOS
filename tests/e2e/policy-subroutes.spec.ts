import { test, expect } from '@playwright/test';

/**
 * Policy Center Sub-Routes E2E Tests
 *
 * Extends the existing policies.spec.ts with coverage for:
 * - /policies/codified — Technical rules engine
 * - /policies/lifecycle — Policy lifecycle management
 * - /policies/agents — Agent panel (already tested in sub-agent-panel.spec.ts)
 */
test.describe('Policy Center - Codified Rules', () => {
    test('should display codified rules engine', async ({ page }) => {
        await page.goto('/policies/codified');
        await page.waitForLoadState('networkidle');

        // Verify codified rules page loads with some key content
        // The page imports MOCK_CODIFIED_RULES and uses Code2, Terminal icons
        await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 15000 });
    });
});

test.describe('Policy Center - Lifecycle', () => {
    test('should display lifecycle management view', async ({ page }) => {
        await page.goto('/policies/lifecycle');
        await page.waitForLoadState('networkidle');

        // The lifecycle page has policies with stage tracking
        await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 15000 });
    });
});

test.describe('Policy Center - Statistics', () => {
    test('should display policy statistics bar on main page', async ({ page }) => {
        await page.goto('/policies');
        await page.waitForLoadState('networkidle');

        // Verify statistics bar content
        await expect(page.getByText('Active Enforcement')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Automated Rules')).toBeVisible();
        await expect(page.getByText('Pending Review')).toBeVisible();
        await expect(page.getByText('Policy Drift')).toBeVisible();
    });

    test('should display policy repository with count', async ({ page }) => {
        await page.goto('/policies');
        await page.waitForLoadState('networkidle');

        await expect(page.getByText('Policy Repository')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/active requirements/)).toBeVisible();
    });

    test('should display export and sort controls', async ({ page }) => {
        await page.goto('/policies');
        await page.waitForLoadState('networkidle');

        await expect(page.getByText('Sort: Newest')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Export Audit Log')).toBeVisible();
    });
});
