import { test, expect } from '@playwright/test';

test('Marketplace Home Loads ZS Library Elements', async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem('helix_demo_role', 'business_user');
        localStorage.setItem('helix_session_unlocked', 'true');
    });

    await page.goto('/marketplace');

    // Check Hero Search
    await expect(page.getByPlaceholder(/Search the Enterprise Data Catalog/)).toBeVisible();

    // Check Marketplace overview section
    await expect(page.getByRole('heading', { name: 'Marketplace Overview' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vendors' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

    // Check Widgets
    await expect(page.getByText('Recommended')).toBeVisible();
    await expect(page.getByText('Popular')).toBeVisible();

});

test('Marketplace Datasets Filter by Standards', async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem('helix_demo_role', 'business_user');
        localStorage.setItem('helix_session_unlocked', 'true');
    });

    await page.goto('/marketplace/datasets');

    // Wait for auth to resolve
    await expect(page.getByText('Verifying permissions…')).not.toBeVisible({ timeout: 10000 });

    // Wait for the list of datasets to load
    await expect(page.getByText('Optum Clinformatics Data Mart')).toBeVisible({ timeout: 10000 });

    // Check that CDISC badge is visible
    await expect(page.getByText('CDISC').first()).toBeVisible();

    // The faceted filters text: Standards, CDISC (SDTM/ADaM)
    const cdiscFilter = page.locator('button').filter({ hasText: 'CDISC (SDTM/ADaM)' });
    await expect(cdiscFilter).toBeVisible();

    // Click the filter
    await cdiscFilter.click();

    // Verify a visible non-CDISC dataset drops out when the filter is applied
    await expect(page.getByText('Optum Clinformatics Data Mart')).not.toBeVisible();
});

test('Marketplace Agentic Concierge Standards Match', async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem('helix_demo_role', 'business_user');
        localStorage.setItem('helix_session_unlocked', 'true');
    });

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

    // Wait for result cards to render in the concierge modal
    await expect(page.getByRole('heading', { name: 'Oncology EHR Gold v3' })).toBeVisible({ timeout: 15000 });
});
