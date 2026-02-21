import { test, expect } from '@playwright/test';

test.describe('Operations Lead - Data Lineage', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');

        // Open the role switcher
        await page.getByTestId('role-switcher-trigger').click();

        // Select Operations Lead
        await page.getByTestId('role-option-operations').click();

        // Wait for role state to persist across context
        await page.waitForTimeout(1000);
    });

    test('can access and view data lineage board', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/lineage');
        await page.waitForTimeout(3000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: 'Lineage Engine' })).toBeVisible();
        await expect(page.getByText('Operations Control')).toBeVisible();

        // Verify metrics loaded
        await expect(page.getByText('Active Agents', { exact: true })).toBeVisible();
        await expect(page.getByText('Auto-Resolved RCA', { exact: true })).toBeVisible();
        await expect(page.getByText('Anomalies Blocked', { exact: true })).toBeVisible();

        // Verify DAG nodes are present
        await expect(page.getByText('Patient_EMR_Source')).toBeVisible();
        await expect(page.getByText('Oncology_Gold_Standard')).toBeVisible();

        // Click a node to open metadata modal
        await page.getByText('Patient_EMR_Source').click();

        // Verify metadata modal shows up
        await expect(page.getByText('Operational Insight')).toBeVisible();
        await expect(page.getByText('clinical_core')).toBeVisible();
        await expect(page.getByText('Dr. Sarah Chen')).toBeVisible();

        // Close modal
        await page.getByRole('button', { name: 'Close' }).click({ force: true });
        await expect(page.getByText('Asset Metadata')).not.toBeVisible();
    });
});
