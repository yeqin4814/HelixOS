import { test, expect } from '@playwright/test';

test('Products Subpage Loads and Displays Cards', async ({ page }) => {
    // Navigate directly to Products page
    await page.goto('/marketplace/products');

    // Verify URL
    await expect(page).toHaveURL(/\/marketplace\/products/);

    // 4. Verify Header
    await expect(page.getByRole('heading', { name: 'Data Products Library' })).toBeVisible();

    // 5. Verify Filter Rail (Use Case is now an h4 heading in the aside)
    await expect(page.getByRole('heading', { name: 'Use Case' })).toBeVisible();

    // 6. Verify Specific Product Cards (from Mock Data)
    await expect(page.getByText('Trial Design Cohort')).toBeVisible();
    await expect(page.getByText('Omnichannel Marketing 360')).toBeVisible();
    await expect(page.getByText('RWE Safety Signal Detection')).toBeVisible();

    // 7. Verify Tags/Use Cases exist
    await expect(page.getByText('Site Selection', { exact: true })).toBeVisible();
    await expect(page.getByText('Pharmacovigilance')).toBeVisible();

    // 8. Verify product card structure has the footer with Sources
    await expect(page.getByText('Sources').first()).toBeVisible();
});
