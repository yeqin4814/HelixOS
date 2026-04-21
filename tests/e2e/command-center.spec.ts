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

    // Verify mission-control link is visible in the tab navigation
    const missionControlLink = page.getByRole('link', { name: /Mission Control/ });
    await expect(missionControlLink).toBeVisible();
});

test('Mission Control is accessible via navigation', async ({ page }) => {
    // Navigate directly to mission-control page
    await page.goto('/command-center/mission-control');
    await expect(page).toHaveURL(/.*\/command-center\/mission-control/);

    // Verify mission control content loads
    await expect(page.getByRole('button', { name: /Execute Intent/i })).toBeVisible();
    await expect(page.getByText('Swarm Narrative Feed')).toBeVisible();
});
