import { test, expect } from '@playwright/test';

test('Fit Library Interactive Ranking', async ({ page }) => {
    await page.goto('/quality/fit-library');

    // Switch to Fit Library Tab - Using direct click on text element which is more reliable in this layout
    await page.click('text=Fit Library');

    // Verify Two-Column Layout elements
    await expect(page.getByText('Target Intent', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fitness Ranking' })).toBeVisible();

    // Verify default selection
    await expect(page.getByText('Optimized for: Patient Identification for Trials')).toBeVisible();

    // Search for a specific use case
    const searchInput = page.getByPlaceholder('Type use case on your mind...');
    await searchInput.fill('Commercial');

    // Select 'Patient Journey Analysis'
    await page.getByText('Patient Journey Analysis').click();

    // Verify dynamic update
    await expect(page.getByText('Optimized for: Patient Journey Analysis')).toBeVisible();

    // Check for high-scoring datasets in the commercial context
    // Commercial Insights (Gold) should be #1
    await expect(page.getByText('Commercial Insights (Gold)')).toBeVisible();
    await expect(page.getByText('99%')).toBeVisible();
});
