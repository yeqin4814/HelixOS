import { test, expect } from '@playwright/test';

test('Policy Center Loads Policies and Filters', async ({ page }) => {
    await page.goto('/policies');

    await expect(page.getByRole('heading', { name: 'Policy Center' })).toBeVisible();

    // Check current Mock Policies (updated from legacy names)
    await expect(page.getByText('PII Masking Standard')).toBeVisible();
    await expect(page.getByText('Clinical Data Ingestion SLA')).toBeVisible();

    // Check Enforcement Types (replaces old Active/Draft status badges)
    await expect(page.getByText('Automated').first()).toBeVisible();
    await expect(page.getByText('Manual').first()).toBeVisible();
});
