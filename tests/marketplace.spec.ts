import { test, expect } from '@playwright/test';

test('Marketplace Home Loads ZS Library Elements', async ({ page }) => {
    await page.goto('/marketplace');

    // Check Hero Search
    await expect(page.getByPlaceholder(/Search the Enterprise Data Catalog/)).toBeVisible();

    // Check Categories (Browse by Topic)
    await expect(page.getByText('Library Topics')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vendors' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

    // Check Widgets
    await expect(page.getByText('Recommended')).toBeVisible();
    await expect(page.getByText('Popular')).toBeVisible();

});

test('Marketplace Datasets Filter by Standards', async ({ page }) => {
    await page.goto('/marketplace/datasets');

    // Wait for auth to resolve
    await expect(page.getByText('Verifying permissions…')).not.toBeVisible({ timeout: 10000 });

    // Wait for the list of datasets to load
    await expect(page.getByText('Global Oncology Clinical Trials (Phase III)')).toBeVisible({ timeout: 10000 });

    // Check that CDISC badge is visible
    await expect(page.getByText('CDISC').first()).toBeVisible();

    // The faceted filters text: Standards, CDISC (SDTM/ADaM)
    const cdiscFilter = page.locator('button').filter({ hasText: 'CDISC (SDTM/ADaM)' });
    await expect(cdiscFilter).toBeVisible();

    // Click the filter
    await cdiscFilter.click();

    // Verify 'Global Oncology Clinical Trials' is still visible (it has CDISC)
    await expect(page.getByText('Global Oncology Clinical Trials (Phase III)')).toBeVisible();

    // Verify 'North America Payer Claims (Commercial)' (OMOP only) is NOT visible
    await expect(page.getByText('North America Payer Claims (Commercial)')).not.toBeVisible();
});

test('Marketplace Agentic Concierge Standards Match', async ({ page }) => {
    await page.goto('/marketplace');

    // Wait for auth to resolve
    await expect(page.getByText('Verifying permissions…')).not.toBeVisible({ timeout: 10000 });

    // Click the concierge button in the hero area
    await page.getByText('Active Support').click();

    // Type intent in IntentCanvas
    const input = page.getByPlaceholder(/I'm looking for patient segments/);
    await input.fill('I am looking for Oncology EHR data with CDISC standards');

    // Press Enter to submit
    await input.press('Enter');

    // Wait for refining state
    await expect(page.getByText('Refined Results Available')).toBeVisible({ timeout: 15000 });

    // Expect Oncology EHR Gold v3 to be a match
    await expect(page.getByText('Oncology EHR Gold v3')).toBeVisible();
});
