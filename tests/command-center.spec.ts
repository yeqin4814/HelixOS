import { test, expect } from '@playwright/test';

test('Command Center Loads with Key Elements', async ({ page }) => {
    // Navigate to root (should redirect to /command-center)
    await page.goto('/');
    await expect(page).toHaveURL(/.*\/command-center/);

    // Check Page Title
    await expect(page.getByRole('heading', { name: 'Program Health' })).toBeVisible();

    // Check KPI Cards
    await expect(page.getByText('Overall Quality Score')).toBeVisible();
    await expect(page.getByText('Critical Risk Assets')).toBeVisible();

    // Check Risk Heatmap
    await expect(page.getByText('Global Risk Heatmap')).toBeVisible();
    await expect(page.getByText('North America')).toBeVisible();

    // Check Layout Shell
    await expect(page.getByText('Helix OS')).toBeVisible(); // Sidebar

    // Verify Tab Switching to Agent Control
    await page.getByRole('tab', { name: 'Agent Control' }).click();
    await expect(page.getByText('AGENT CONTROL', { exact: true })).toBeVisible();
    await expect(page.getByText('AGENTS ACTIVE')).toBeVisible();
});
