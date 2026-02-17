import { test, expect } from '@playwright/test';

test('Marketplace Home Loads ZS Library Elements', async ({ page }) => {
    await page.goto('/marketplace');

    await page.goto('/marketplace');

    // Check Hero Search
    await expect(page.getByPlaceholder('Search the Enterprise Data Catalog...')).toBeVisible();

    // Check Categories (Browse by Topic)
    await expect(page.getByText('Library Topics')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vendors' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

    // Check Widgets
    await expect(page.getByText('Recommended')).toBeVisible();
    await expect(page.getByText('Popular')).toBeVisible();

    // Check Navigation

});
