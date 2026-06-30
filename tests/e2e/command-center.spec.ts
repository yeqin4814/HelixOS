import { test, expect } from '@playwright/test';

test('Command Center Loads with Key Elements', async ({ page }) => {
    // Navigate directly to /command-center
    await page.goto('/command-center');
    await expect(page).toHaveURL(/.*\/command-center/);

    // Check launcher shell in the current command-center experience
    await expect(page.getByRole('region', { name: 'Command Center launcher' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Where should we begin today?' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Launch Governance Agent' })).toBeVisible();

    // Check Risk Heatmap
    await expect(page.getByText('Risk Distribution Topology')).toBeVisible();
    await expect(page.getByText('North America')).toBeVisible();

    // Check top-level navigation label
    await expect(page.getByRole('link', { name: 'Governance' })).toBeVisible();

    // Verify module menu affordance is visible for tool navigation
    await expect(page.getByRole('button', { name: 'Open module menu' })).toBeVisible();
});

test('Mission Control is accessible via navigation', async ({ page }) => {
    // Navigate directly to mission-control page
    await page.goto('/command-center/mission-control');
    await expect(page).toHaveURL(/.*\/command-center\/mission-control/);

    // Verify mission control content loads
    await expect(page.getByRole('button', { name: /Execute Intent/i })).toBeVisible();
    await expect(page.getByText('Swarm Narrative Feed')).toBeVisible();
});
