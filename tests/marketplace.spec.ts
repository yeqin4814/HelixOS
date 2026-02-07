import { test, expect } from '@playwright/test';

test('Marketplace Home Loads ZS Library Elements', async ({ page }) => {
    await page.goto('/marketplace');

    await page.goto('/marketplace');

    // Check Hero Search
    await expect(page.getByPlaceholder('Search Data Library...')).toBeVisible();

    // Check Categories (Browse by Topic)
    await expect(page.getByText('Browse the Library by Topic')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vendors' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

    // Check Widgets
    await expect(page.getByText('Recommended for you')).toBeVisible();
    await expect(page.getByText('Popular Data Offerings')).toBeVisible();

    // Check Navigation

});
