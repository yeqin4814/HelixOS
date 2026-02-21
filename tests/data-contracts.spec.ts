import { test, expect } from '@playwright/test';

test.describe('Operations Lead - Data Contracts', () => {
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

    test('can access and view data contracts board', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/contracts');
        await page.waitForURL('/contracts', { timeout: 10000 });
        await page.waitForTimeout(1000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: 'Contract, Compliance & Access Gateway' })).toBeVisible();
        await expect(page.getByText('Monitor active data agreements, privacy queue (RTBF), provision access, and audit logs.')).toBeVisible();

        // Verify metrics loaded
        await expect(page.getByText('Active Contracts', { exact: true }).first()).toBeVisible();
        await expect(page.getByText('SLA Breaches', { exact: true })).toBeVisible();
        await expect(page.getByText('Pending RTBF', { exact: true })).toBeVisible();

        // Verify Tab: Active Contracts
        await expect(page.getByRole('tab', { name: 'Active Contracts' })).toBeVisible();

        // Verify Tab: Right to be Forgotten Queue
        const rtbfTab = page.getByRole('tab', { name: 'Right to be Forgotten' });
        await expect(rtbfTab).toBeVisible();
        await rtbfTab.click();
        await expect(page.getByRole('heading', { name: 'Privacy & RTBF Deletion Queue' })).toBeVisible();

        // Verify Tab: Access Provisioning
        const accessTab = page.getByRole('tab', { name: 'Access Provisioning' });
        await expect(accessTab).toBeVisible();
        await accessTab.click();
        await expect(page.getByRole('heading', { name: 'Access Provisioning Dashboard' })).toBeVisible();

        // Verify Tab: Immutable Audit Log
        const auditTab = page.getByRole('tab', { name: 'Immutable Audit Log' });
        await expect(auditTab).toBeVisible();
        await auditTab.click();
        await expect(page.getByRole('heading', { name: 'Compliance Audit Ledger' })).toBeVisible();
    });
});
