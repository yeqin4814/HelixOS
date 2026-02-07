import { test, expect } from '@playwright/test';

test('Products Subpage Loads and Displays Cards', async ({ page }) => {
    // 1. Start from Marketplace Home
    await page.goto('/marketplace');

    // 2. Click on "Products" category
    await page.locator('a[href="/marketplace/products"]').first().click();

    // 3. Verify URL
    await expect(page).toHaveURL(/\/marketplace\/products/);

    // 4. Verify Header
    await expect(page.getByRole('heading', { name: 'Data Products Library' })).toBeVisible();

    // 5. Verify Filter Rail Check
    await expect(page.locator('aside').getByText('Use Case')).toBeVisible();

    // 6. Verify Specific Product Cards (from Mock Data)
    await expect(page.getByText('Trial Design Cohort')).toBeVisible();
    await expect(page.getByText('Omnichannel Marketing 360')).toBeVisible(); // Platinum tier check
    await expect(page.getByText('RWE Safety Signal Detection')).toBeVisible();

    // 7. Verify Tags/Use Cases exist
    await expect(page.getByText('Site Selection', { exact: true })).toBeVisible();
    await expect(page.getByText('Pharmacovigilance')).toBeVisible();

    // 8. Verify Certification Badge
    await expect(page.locator('.text-emerald-600').first()).toBeVisible();
});
