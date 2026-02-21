import { test, expect } from '@playwright/test';

test.describe('Command Center — Lineage Tab', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/command-center/lineage');
        await page.waitForLoadState('networkidle');
    });

    test('should display Lineage page with KPI cards', async ({ page }) => {
        // Verify the Lineage tab is active
        await expect(page.getByRole('link', { name: 'Lineage', exact: true })).toBeVisible();

        // Verify KPI cards
        await expect(page.getByText('Enterprise Risk Score')).toBeVisible();
        await expect(page.getByText('Data Capital at Risk')).toBeVisible();
        await expect(page.getByText('Global Automation Rate')).toBeVisible();
        await expect(page.getByText('Cross-Domain Impact Events')).toBeVisible();
    });

    test('should display Impact Radar with events', async ({ page }) => {
        await expect(page.getByText('Cross-Domain Blast Radius')).toBeVisible();

        // Verify impact event entries (from BLAST_RADIUS_SCENARIOS)
        await expect(page.getByText('An upstream schema change in Epic EHR will break the Clinical ETL pipeline')).toBeVisible();
        await expect(page.getByText('Vendor schema drift from IQVIA Claims will corrupt the Claims Normalizer')).toBeVisible();
        await expect(page.getByText('A column deprecation in the Veeva CRM feed will sever the HCP Enrichment process')).toBeVisible();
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
        await expect(page.getByPlaceholder('Search chains…')).toBeVisible();

        // Verify chain entries
        await expect(page.getByText('LIN-001')).toBeVisible();
        await expect(page.getByText('LIN-004')).toBeVisible();
    });
});
