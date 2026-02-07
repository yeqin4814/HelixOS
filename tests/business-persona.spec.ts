import { test, expect } from '@playwright/test';

test('Business User Persona Workflow', async ({ page }) => {
    // 1. Start as Admin (Default)
    await page.goto('/marketplace'); // Start at marketplace to see Sidebar

    // Verify Admin Links exist
    await expect(page.getByText('Command Center')).toBeVisible();

    // 2. Switch to Business User
    // Click User Icon (Avatar)
    await page.locator('header button').filter({ has: page.locator('svg.lucide-user') }).click();

    // Select "Business User" from dropdown
    await page.getByText('Business User').click();

    // 3. Verify Sidebar Update
    // Command Center should be hidden or removed
    await expect(page.getByRole('link', { name: 'Command Center' })).not.toBeVisible();
    // Marketplace should still be visible
    await expect(page.getByRole('link', { name: 'Marketplace' })).toBeVisible();

    // 4. Navigate to Datasets to check Request Access
    await page.locator('a[href="/marketplace/datasets"]').first().click();

    // 5. Click "Request Access" on the first card
    // Use a specific locator for the button
    const requestBtn = page.getByRole('button', { name: 'Request Access' }).first();
    await expect(requestBtn).toBeVisible();
    await requestBtn.click();

    // Check if we navigated away (which would mean stopPropagation failed)
    await expect(page).toHaveURL(/\/marketplace\/datasets$/);

    // 6. Verify Modal Opens
    await expect(page.getByText('Access Assistant')).toBeVisible();
    await expect(page.getByText('Why do you need access?')).toBeVisible();

    // 7. Interact with Chat
    const input = page.getByPlaceholder('Describe your use case...');
    await input.fill('I need this for the Q3 analysis.');
    await page.getByRole('button').filter({ has: page.locator('svg.lucide-send') }).click();

    // 8. Verify Approval Flow (After timeout)
    // Wait for "Access Approved" text which appears after ~1.5s
    await expect(page.getByText('Access Approved')).toBeVisible({ timeout: 5000 });
});
