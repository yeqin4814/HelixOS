import { test, expect } from '@playwright/test';

test('Products Subpage Loads and Displays Cards', async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem('helix_demo_role', 'business_user');
        localStorage.setItem('helix_session_unlocked', 'true');
    });

    // Navigate directly to Products page
    await page.goto('/marketplace/products');

    // Verify URL
    await expect(page).toHaveURL(/\/marketplace\/products/);

    // 4. Verify Header
    await expect(page.getByRole('heading', { name: 'Data Products Library' })).toBeVisible();

    // 5. Verify filter rail
    await expect(page.getByRole('heading', { name: 'Domain' })).toBeVisible();

    // 6. Verify Specific Product Cards (from Mock Data)
    await expect(page.getByText('Trial Design Cohort')).toBeVisible();
    await expect(page.getByText('Omnichannel Marketing 360')).toBeVisible();
    await expect(page.getByText('RWE Safety Signal Detection')).toBeVisible();

    // 7. Verify Tags/Use Cases exist
    await expect(page.getByText('Site Selection', { exact: true })).toBeVisible();
    await expect(page.getByText('Pharmacovigilance')).toBeVisible();

    // 8. Verify access action is available on product cards
    await expect(page.getByRole('button', { name: 'Request Access' }).first()).toBeVisible();
});
