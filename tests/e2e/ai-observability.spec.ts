import { test, expect } from '@playwright/test';

test.describe('Operations Lead - AI Observability', () => {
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

    test('can access and view AI observability hub', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/ai-observability');
        await page.waitForURL('/ai-observability', { timeout: 10000 });
        await page.waitForTimeout(1000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: /AI Observability/i })).toBeVisible();
        await expect(page.getByText('Unified agent reasoning, deterministic guardrails, and autonomous fleet telemetry.')).toBeVisible();

        // Verify metrics loaded
        await expect(page.getByText('Total Traces', { exact: true }).first()).toBeVisible();
        await expect(page.getByText('Safety Rate', { exact: true })).toBeVisible();
        await expect(page.getByText('Violations', { exact: true })).toBeVisible();

        // Verify Reasoning Traces (default active tab)
        await expect(page.getByText('Reasoning Traces')).toBeVisible();

        // Verify Agent Fleet
        const fleetTab = page.getByRole('button', { name: 'Agent Fleet' });
        await expect(fleetTab).toBeVisible();
        await fleetTab.click();
        await expect(page.getByRole('heading', { name: 'Autonomous Fleet Topology' })).toBeVisible();
        await expect(page.getByText('Sentinel')).toBeVisible();

        // Verify Guardrails
        const guardrailsTab = page.getByRole('button', { name: 'Guardrails' });
        await expect(guardrailsTab).toBeVisible();
        await guardrailsTab.click();
        await expect(page.getByRole('heading', { name: 'Deterministic Guardrails' })).toBeVisible();
        await expect(page.getByText('Data Exfiltration Barrier')).toBeVisible();

        // Verify Accounting
        const costTab = page.getByRole('button', { name: 'Accounting' });
        await expect(costTab).toBeVisible();
        await costTab.click();
        await expect(page.getByRole('heading', { name: 'Compute & Token Accounting' })).toBeVisible();
    });
});
