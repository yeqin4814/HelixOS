import { test, expect } from '@playwright/test';

test.describe('Operations Lead - Agent Telemetry', () => {
    test.beforeEach(async ({ page }) => {
        page.on('pageerror', error => {
            console.error('=== PAGE ERROR ===');
            console.error(error.message);
        });
        await page.goto('/');

        // Open the role switcher
        await page.getByTestId('role-switcher-trigger').click();

        // Select Operations Lead
        await page.getByTestId('role-option-operations').click({ force: true });

        // Wait for role state to persist across context
        await page.waitForTimeout(1000);
    });

    test('can access and view agent telemetry board', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/telemetry');
        await page.waitForURL('/telemetry', { timeout: 10000 });
        await page.waitForTimeout(1000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: 'Agentic AI Orchestration & Telemetry' })).toBeVisible();
        await expect(page.getByText('Deterministic guardrails, fleet mapping, and LLM cost/token accounting.')).toBeVisible();

        // Verify metrics loaded
        await expect(page.getByText('Active Fleet', { exact: true }).first()).toBeVisible();
        await expect(page.getByText('API Spend (MTD)', { exact: true })).toBeVisible();
        await expect(page.getByText('Blocked Actions', { exact: true })).toBeVisible();

        // Verify Agent Fleet Map (default active tab)
        await expect(page.getByRole('heading', { name: 'Autonomous Fleet Topology' })).toBeVisible();
        await expect(page.getByText('Sentinel')).toBeVisible();
        await expect(page.getByText('Watchman')).toBeVisible();

        // Verify System Guardrails
        const guardrailsTab = page.getByRole('tab', { name: 'Deterministic Guardrails' });
        await expect(guardrailsTab).toBeVisible();
        await guardrailsTab.click();
        await expect(page.getByRole('heading', { name: 'Deterministic Guardrails' })).toBeVisible();
        await expect(page.getByText('Data Exfiltration Barrier')).toBeVisible();

        // Verify Cost Accounting
        const costTab = page.getByRole('tab', { name: 'Compute & Token Accounting' });
        await expect(costTab).toBeVisible();
        await costTab.click();
        await expect(page.getByRole('heading', { name: 'Compute & Token Accounting' })).toBeVisible();
        await expect(page.getByText('GPT-4 Turbo')).toBeVisible();
    });
});
