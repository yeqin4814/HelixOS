import { test, expect } from '@playwright/test';

test.describe('Operations Lead Persona', () => {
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

    test('can access global triage hub', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/triage-hub');
        await page.waitForURL('/triage-hub', { timeout: 10000 });
        await page.waitForTimeout(1000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: /SWAT Triage & Issue Remediation Hub/i })).toBeVisible();
        await expect(page.getByText('Severity-based ticketing, automated playbooks, and exception handling.')).toBeVisible();

        // Verify metrics loaded
        await expect(page.getByText('Sev1 Open', { exact: true })).toBeVisible();
        await expect(page.getByText('SLA At Risk', { exact: true })).toBeVisible();

        // Verify the main Grid populated with our mock incidents
        await expect(page.getByText('INC-2026-001')).toBeVisible();
        await expect(page.getByText('Sudden Volume Drop Detected')).toBeVisible();

        // Open an incident panel (Split pane test)
        await page.getByText('Sudden Volume Drop Detected').click();

        // Verify the Incident Details overlay rendered
        await expect(page.getByText('Triage Blueprint')).toBeVisible();
        await expect(page.getByText('AI Diagnostic Context')).toBeVisible();
        await expect(page.getByText('Row Count')).toBeVisible();

        // Verify direct actions on the panel
        await expect(page.getByRole('button', { name: 'Resolve' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'False Positive' })).toBeVisible();
    });

    test('cannot see restricted management or business modules', async ({ page }) => {
        // Quality Center should be hidden (hideFromOps)
        await expect(page.getByRole('link', { name: 'Quality Center' })).not.toBeVisible();

        // Marketplace should be hidden (hideFromOps)
        await expect(page.getByRole('link', { name: 'Marketplace' })).not.toBeVisible();

        // AI Model Registry should be hidden (hideFromOps)
        await expect(page.getByRole('link', { name: 'AI Model Registry' })).not.toBeVisible();

        // Operations specific items SHOULD be visible
        await expect(page.getByRole('link', { name: 'Triage Hub' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Data Contracts' })).toBeVisible();
    });
});
