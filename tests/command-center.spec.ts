import { test, expect } from '@playwright/test';

test('Command Center Loads with Key Elements', async ({ page }) => {
    // Navigate to root (should redirect to /command-center)
    await page.goto('/');
    await expect(page).toHaveURL(/.*\/command-center/);

    // Check Page Title (updated from 'Program Health' to current heading)
    await expect(page.getByRole('heading', { name: 'Governance Command Center' })).toBeVisible();

    // Check KPI Cards
    await expect(page.getByText('Overall Quality Score')).toBeVisible();
    await expect(page.getByText('Critical Risk Assets')).toBeVisible();

    // Check Risk Heatmap
    await expect(page.getByText('Global Risk Heatmap')).toBeVisible();
    await expect(page.getByText('North America')).toBeVisible();

    // Check Layout Shell
    await expect(page.getByText('Helix OS')).toBeVisible(); // Sidebar

    // Verify Agent Panel link is visible in the tab navigation
    const agentPanelLink = page.getByRole('link', { name: /Agent Panel/ });
    await expect(agentPanelLink).toBeVisible();
});

test('Agent Panel is accessible via navigation', async ({ page }) => {
    // Navigate directly to agent-control page
    await page.goto('/command-center/agent-control');
    await expect(page).toHaveURL(/.*\/command-center\/agent-control/);

    // Verify agent panel content loads
    await expect(page.getByText('AGENTS ACTIVE')).toBeVisible();
});
