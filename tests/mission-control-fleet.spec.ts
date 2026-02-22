import { test, expect } from '@playwright/test';

/**
 * Mission Control - Agent Fleet & Execution Tests
 * 
 * Verifies the integration of Microsoft Agent Framework orchestrators
 * within the Mission Control UI.
 */

test.describe('Mission Control - Agent Fleet', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/mission-control');
        // Wait for system initialization message
        await expect(page.getByText(/Global Data Swarm initialized/i)).toBeVisible({ timeout: 10000 });
    });

    test('should display total agent fleet in the FLEET tab', async ({ page }) => {
        // Switch to Fleet tab
        await page.getByRole('button', { name: /FLEET/i }).click();

        // Verify primary agents are visible
        await expect(page.getByText('QUALITY AGENT')).toBeVisible();
        await expect(page.getByText('POLICY AGENT')).toBeVisible();
        await expect(page.getByText('ACCESS AGENT')).toBeVisible();
        await expect(page.getByText('KPI AGENT')).toBeVisible();
        await expect(page.getByText('SEARCH AGENT')).toBeVisible();

        // Verify sub-agent counts (at least one should be present for each)
        const agentCards = page.locator('div.grid > div');
        await expect(agentCards).toHaveCount(6); // 5 Platform + 1 Evidence
    });

    test('should execute Quality Agent intent and show sub-agent usage', async ({ page }) => {
        const input = page.getByPlaceholder(/Check table clinical_trials/i);
        await input.fill('Run validation audit on critical_assets');
        await page.getByRole('button', { name: /Execute Intent/i }).click();

        // Should show routing feedback
        await expect(page.getByText(/Routing/i)).toBeVisible();

        // Verify narrative feed updates
        await expect(page.locator('div.overflow-y-auto').getByText(/The Auditor/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Audit completed successfully/i)).toBeVisible();
    });

    test('should execute Access Agent intent and show Gatekeeper engagement', async ({ page }) => {
        const input = page.getByPlaceholder(/Check table clinical_trials/i);
        await input.fill('I need access to the genomics dataset for cancer research');
        await page.getByRole('button', { name: /Execute Intent/i }).click();

        // Verify Gatekeeper engagment in results/narrative
        // Note: The synthesizer should mention 'The Gatekeeper' was used
        await expect(page.getByText(/The Gatekeeper/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/APPROVED/i).or(page.getByText(/ESC/i))).toBeVisible();
    });

    test('should execute KPI Agent intent and show Forecaster metrics', async ({ page }) => {
        const input = page.getByPlaceholder(/Check table clinical_trials/i);
        await input.fill('Predict storage growth for the next year');
        await page.getByRole('button', { name: /Execute Intent/i }).click();

        await expect(page.getByText(/The Forecaster/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/6-month prediction/i)).toBeVisible();
    });
});
