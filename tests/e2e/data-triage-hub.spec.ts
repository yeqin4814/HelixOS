import { test, expect } from '@playwright/test';

test.describe('Operations Lead - Triage Hub Enhancements', () => {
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

    test('can access and view enhanced triage hub with SWAT features', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/triage-hub');
        await page.waitForURL('/triage-hub', { timeout: 10000 });
        await page.waitForTimeout(1000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: 'SWAT Triage & Issue Remediation Hub' })).toBeVisible();
        await expect(page.getByText('Severity-based ticketing, automated playbooks, and exception handling.')).toBeVisible();

        // Verify Severity Ticketing presence
        await expect(page.getByRole('heading', { name: 'Active Incidents (Sev1/Sev2/Sev3)' })).toBeVisible();
        await expect(page.getByText('Sev1', { exact: true }).first()).toBeVisible();
        await expect(page.getByText('Sev2', { exact: true }).first()).toBeVisible();
        await expect(page.getByText('Sev3', { exact: true }).first()).toBeVisible();

        // Verify Exception Handling Console
        const exceptionTab = page.getByRole('tab', { name: 'Exception Console' });
        await expect(exceptionTab).toBeVisible();
        await exceptionTab.click();
        await expect(page.getByText('Manage known exceptions, data imputations, and accepted schema drift.')).toBeVisible();

        // Verify Automated Playbooks
        const playbooksTab = page.getByRole('tab', { name: 'Automated Playbooks' });
        await expect(playbooksTab).toBeVisible();
        await playbooksTab.click();
        await expect(page.getByRole('heading', { name: 'Self-Healing Playbooks' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Restart Failed Job' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Rerun CDC Stream' })).toBeVisible();
    });
});
