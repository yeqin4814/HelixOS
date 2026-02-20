import { test, expect } from '@playwright/test';

test.describe('Command Center — Lineage Tab', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/command-center/lineage');
        await page.waitForLoadState('networkidle');
    });

    test('should display Lineage page with KPI cards', async ({ page }) => {
        // Verify the Lineage tab is active
        await expect(page.getByRole('link', { name: 'Lineage' })).toBeVisible();

        // Verify KPI cards
        await expect(page.getByText('Tracked Assets')).toBeVisible();
        await expect(page.getByText('Active Lineage Chains')).toBeVisible();
        await expect(page.getByText('Drift Alerts')).toBeVisible();
        await expect(page.getByText('Avg Impact Radius')).toBeVisible();
    });

    test('should display Impact Radar with events', async ({ page }) => {
        await expect(page.getByText('Impact Radar')).toBeVisible();

        // Verify impact event entries
        await expect(page.getByText('Schema change detected in EMR Patient Feed')).toBeVisible();
        await expect(page.getByText('Vendor feed interruption')).toBeVisible();
        await expect(page.getByText('Column deprecation in CRM Export')).toBeVisible();
    });

    test('should display Lineage DAG visualization', async ({ page }) => {
        await expect(page.getByText('Lineage DAG')).toBeVisible();

        // Verify DAG column headers
        await expect(page.getByText('Sources')).toBeVisible();
        await expect(page.getByText('Transforms')).toBeVisible();
        await expect(page.getByText('AI Models', { exact: true })).toBeVisible();

        // Verify sample nodes
        await expect(page.getByText('Epic EHR', { exact: true })).toBeVisible();
        await expect(page.getByText('Clinical ETL', { exact: true })).toBeVisible();
        await expect(page.getByText('Oncology Gold', { exact: true })).toBeVisible();
    });

    test('should display Active Chains panel', async ({ page }) => {
        await expect(page.getByText('Active Chains')).toBeVisible();
        await expect(page.getByPlaceholder('Search chains...')).toBeVisible();

        // Verify chain entries
        await expect(page.getByText('LIN-001')).toBeVisible();
        await expect(page.getByText('LIN-004')).toBeVisible();
    });
});
