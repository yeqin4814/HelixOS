import { test, expect } from '@playwright/test';

test.describe('Insights Center Hardening', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/insights');
        await page.waitForLoadState('networkidle');
    });

    test('should display all four functional zones', async ({ page }) => {
        const zones = ['Clinical Development', 'Medical Affairs', 'Market Access', 'Commercial Insights'];
        for (const zone of zones) {
            await expect(page.getByText(zone)).toBeVisible();
        }
    });

    test('should validate and display analytical stencils', async ({ page }) => {
        // Targeted check for a certified stencil
        await expect(page.getByText('Recruitment Simulator')).toBeVisible();
        await expect(page.getByText('Patient Journey Mapper')).toBeVisible();
    });

    test('should update agent panel when a stencil is selected', async ({ page }) => {
        // Select a stencil
        await page.getByText('Recruitment Simulator').click({ force: true });

        // Verify agent panel reacts
        const agentPanel = page.locator('aside, .border-l').filter({ hasText: 'Insight Concierge' });
        await expect(agentPanel.getByText('Recruitment Simulator')).toBeVisible({ timeout: 10000 });

        // Verify guardrail log (simulated console check if possible, or just behavior)
        await expect(agentPanel.getByText('pre-configured the parameters')).toBeVisible();
    });

    test('should handle parameter updates in the agent panel', async ({ page }) => {
        await page.getByText('Recruitment Simulator').click({ force: true });

        const input = page.locator('input[placeholder*="Refine"]');
        await input.fill('Oncology focus in EU5');
        await page.keyboard.press('Enter');

        // Verify processing state or updated history
        await expect(page.getByText('updated the analysis parameters')).toBeVisible({ timeout: 10000 });
    });
});
