import { test, expect } from '@playwright/test';

test('Business User Persona Workflow', async ({ page }) => {
    // Increase timeout for this test since it involves LLM calls
    test.setTimeout(60000);

    // 1. Start as Admin (Default = "Management Team")
    await page.goto('/marketplace');

    // Verify Admin Links exist
    await expect(page.getByText('Command Center')).toBeVisible();

    // 2. Switch to Business User
    await page.getByTestId('role-switcher-trigger').click();
    await page.getByTestId('role-option-business').click();
    await page.waitForTimeout(1000);

    // 3. Verify Sidebar Update
    await expect(page.getByRole('link', { name: 'Command Center' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Marketplace' })).toBeVisible();

    // 4. Navigate to Datasets listing
    await page.locator('a[href="/marketplace/datasets"]').first().click();
    await expect(page).toHaveURL(/\/marketplace\/datasets/);

    // 5. Verify dataset listing loads
    await expect(page.getByText('Datasets Catalog')).toBeVisible();
    const requestBtns = page.getByRole('button', { name: 'Request Access' });
    await expect(requestBtns.first()).toBeVisible({ timeout: 5000 });

    // 6. Navigate directly to a specific dataset detail page (Consumer Script Volume) to avoid collisions with other tests
    await page.goto('/marketplace/datasets/3');
    await expect(page).toHaveURL(/\/marketplace\/datasets\/.+/);

    // 7. Click "Request Access" on the detail page
    const detailRequestBtn = page.getByRole('button', { name: 'Request Access' }).first();
    await expect(detailRequestBtn).toBeVisible();
    await detailRequestBtn.click();

    // 8. Verify Access Request Wizard Opens — wait for the intent step
    await expect(page.getByText('Why do you need access?')).toBeVisible({ timeout: 10000 });

    // 9. Fill the intent textarea (min 10 chars required)
    const textarea = page.locator('textarea');
    await expect(textarea).toBeVisible({ timeout: 5000 });
    await textarea.fill('I need this dataset to complete the Q3 analysis for the Oncology division report.');

    // 10. Click Submit Request button
    await page.getByRole('button', { name: /Submit Request/ }).click();

    // 11. Verify processing started
    await expect(page.getByText('Analyzing Request...')).toBeVisible({ timeout: 5000 });

    // 12. Verify result displays (LLM call + animation may take time)
    await expect(page.getByRole('heading', { name: /Access (Approved|Granted)|Request Rejected|Escalated for Review/ })).toBeVisible({ timeout: 30000 });
});
