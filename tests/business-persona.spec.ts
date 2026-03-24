import { test, expect } from '@playwright/test';

test('Business User Persona Workflow', async ({ page }) => {
    // Increase timeout for this test since it involves LLM calls
    test.setTimeout(120000);

    await page.addInitScript(() => {
        localStorage.setItem('helix_demo_role', 'business_user');
        localStorage.setItem('helix_session_unlocked', 'true');
    });

    // 1. Load a business-user-accessible route
    await page.goto('/marketplace/datasets');

    // 2. Verify sidebar update for business user
    await expect(page.getByRole('link', { name: 'Command Center' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Market' })).toBeVisible();

    // 4. Navigate to Datasets listing
    await expect(page).toHaveURL(/\/marketplace\/datasets/);

    // 5. Verify dataset listing loads
    await expect(page.getByRole('heading', { name: 'Datasets Catalog' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Request Access' }).first()).toBeVisible({ timeout: 5000 });

    // 6. Open the first live dataset detail page from the current listing
    const firstDatasetCard = page.locator('[role="button"]').filter({ has: page.getByRole('button', { name: 'Request Access' }).first() }).first();
    await firstDatasetCard.click();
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
    await expect(page.getByRole('heading', { name: /Access (Approved|Granted)|Request Rejected|Escalated for Review/ })).toBeVisible({ timeout: 60000 });
});
