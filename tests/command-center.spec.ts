import { test, expect } from '@playwright/test';

test('Command Center Loads with Key Elements', async ({ page }) => {
    // Navigate directly to /command-center
    await page.goto('/command-center');
    await expect(page).toHaveURL(/.*\/command-center/);

    // Check Page Title
    await expect(page.getByRole('heading', { name: 'Governance Command Center' })).toBeVisible();

    // Check KPI Cards (current naming)
    await expect(page.getByText('Quality Score')).toBeVisible();
    await expect(page.getByText('Risk Assets')).toBeVisible();

    // Check Risk Heatmap
    await expect(page.getByText('Risk Distribution Topology')).toBeVisible();
    await expect(page.getByText('North America')).toBeVisible();

    // Check Layout Shell — sidebar uses uppercase
    await expect(page.getByText('HELIX OS', { exact: true })).toBeVisible();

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
