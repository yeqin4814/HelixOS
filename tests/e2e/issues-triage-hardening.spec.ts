import { test, expect } from '@playwright/test';

test.describe('Ralph Loop: Issue Triage Hardening', () => {
    test.beforeEach(async ({ page, context }) => {
        // Set admin persona
        await context.clearCookies();
        await page.goto('/command-center/issues');
        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');
    });

    test('US-001 & US-002: Renders dynamic KPIs and Issue Log with mock data', async ({ page }) => {
        // Check Page Header
        await expect(page.getByRole('heading', { name: 'Rapid Issue Triage' })).toBeVisible();

        // Check KPI cards (derived dynamically from mock data)
        // From mock-incidents.ts: 1 Sev1 incident, 4 Open issues, avg progress ~48%
        await expect(page.getByText('Sev1 Incidents')).toBeVisible();
        await expect(page.getByText('Open Issues')).toBeVisible();
        await expect(page.getByText('Avg TTR')).toBeVisible();
        await expect(page.getByText('Remediation Rate')).toBeVisible();

        // Ensure table has populated incidents
        const rows = page.locator('table tbody tr');
        await expect(rows).toHaveCount(5); // Assuming 5 mock records
    });

    test('US-003: View Lineage navigation passes incident context', async ({ page }) => {
        // Find the first "View Lineage" link
        const lineageLink = page.getByRole('link', { name: /View Lineage/i }).first();
        await expect(lineageLink).toBeVisible();

        // Click it and verify navigation to lineage with param
        await Promise.all([
            page.waitForURL('**/command-center/lineage?incidentId=*'),
            lineageLink.click()
        ]);

        // Assert URL contains incidentId parameter
        expect(page.url()).toContain('/command-center/lineage?incidentId=');
    });

    test('US-004: SWAT Banner simulates alert dispatch', async ({ page }) => {
        // Ensure we are back on issues page
        await page.goto('/command-center/issues');

        // Check if the SWAT incident banner is visible
        const swatBanner = page.locator('text=SWAT Incident:');
        await expect(swatBanner).toBeVisible();

        // Check the Dispatch Alerts button
        const dispatchBtn = page.getByRole('button', { name: /Dispatch Alerts/i });
        await expect(dispatchBtn).toBeVisible();

        // Click and verify the success toast notification
        await dispatchBtn.click();

        // Wait for the simulated alert toast (timeout 3000ms max for the toast)
        const toastTitle = page.getByText('Alerts Dispatched');
        await expect(toastTitle).toBeVisible({ timeout: 5000 });

        const toastDesc = page.getByText(/notifications sent to/i);
        await expect(toastDesc).toBeVisible({ timeout: 5000 });
    });
});
