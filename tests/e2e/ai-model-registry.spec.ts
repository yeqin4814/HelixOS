import { test, expect } from '@playwright/test';

/**
 * AI Model Registry E2E Tests
 *
 * Verifies the AI Model Registry page:
 * - Page loads with header and model cards
 * - Filter sidebar (risk level, lifecycle)
 * - Search functionality
 * - Model card content
 */
test.describe('AI Model Registry', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/ai-model-registry');
        await page.waitForLoadState('networkidle');
    });

    test('should display registry with header and Register button', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'AI Model Registry' })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Catalog, monitor, and govern AI models')).toBeVisible();
        await expect(page.getByRole('button', { name: /Register Model/i })).toBeVisible();
    });

    test('should display filter sidebar with risk and lifecycle filters', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'AI Model Registry' })).toBeVisible({ timeout: 15000 });
        await expect(page.getByPlaceholder('Search models…')).toBeVisible();
        await expect(page.getByText('Risk Level')).toBeVisible();
        await expect(page.getByText('Lifecycle')).toBeVisible();

        // Verify filter options
        await expect(page.getByText('High Risk')).toBeVisible();
        await expect(page.getByText('Medium Risk')).toBeVisible();
        await expect(page.getByText('Low Risk')).toBeVisible();
    });

    test('should display model cards after loading', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'AI Model Registry' })).toBeVisible({ timeout: 15000 });

        // Wait for skeleton loading to finish and model cards to render
        await expect(page.locator('.animate-pulse')).toHaveCount(0, { timeout: 15000 });

        // Verify summary count is visible
        await expect(page.getByText('Summary')).toBeVisible();

        // Verify specific models from OpenMetadata integration
        await expect(page.getByText('AlphaFold 3')).toBeVisible();
        await expect(page.getByText('TwinGen')).toBeVisible();
    });

    test('should show search functionality', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'AI Model Registry' })).toBeVisible({ timeout: 15000 });

        const searchInput = page.getByPlaceholder('Search models…');
        await expect(searchInput).toBeVisible();

        // Type a search query
        await searchInput.fill('Clinical');
        await page.waitForTimeout(500); // Allow for filter debounce

        // Summary should update
        await expect(page.getByText('Summary')).toBeVisible();
    });
});
