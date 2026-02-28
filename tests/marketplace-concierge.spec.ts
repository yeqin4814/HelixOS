import { test, expect } from '@playwright/test';

test('Marketplace Concierge Opens and Displays Results', async ({ page }) => {
    // Navigate to Marketplace
    await page.goto('/marketplace');
    await expect(page).toHaveURL(/.*\/marketplace/);

    // Open Concierge
    const conciergeButton = page.getByText('Active Support', { exact: true });
    await expect(conciergeButton).toBeVisible();
    await conciergeButton.click();

    // Verify Modal Header
    await expect(page.getByText('Active Support', { exact: true }).nth(1)).toBeVisible();

    // Verify Intent Canvas is visible (default step)
    await expect(page.getByText("What's the business or research objective you have in mind?")).toBeVisible();

    // Enter Intent
    const textarea = page.getByPlaceholder(/I'm looking for/);
    await textarea.fill('Find oncology datasets in Europe');
    await page.keyboard.press('Enter');

    // Wait for agent to start thinking
    await expect(page.getByText(/Synthesizing Requirements|Evaluating Catalog Fit|Refined Results Available/)).toBeVisible({ timeout: 10000 });

    // Verify results show up
    await expect(page.getByText('Matches', { exact: true })).toBeVisible({ timeout: 15000 });

    // Check for Pharma Quality Scorecard
    await expect(page.getByText('Pharma Quality Excellence (GxP)').first()).toBeVisible();
    await expect(page.getByText('Volume').first()).toBeVisible();
    await expect(page.getByText('Reliability').first()).toBeVisible();
});
