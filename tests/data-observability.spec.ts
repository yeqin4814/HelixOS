import { test, expect } from '@playwright/test';

test.describe('Operations Lead - Observability Engine', () => {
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

    test('can access and view observability engine', async ({ page }) => {
        // Navigate explicitly to avoid React router race conditions after role switch
        await page.goto('/observability');
        await page.waitForURL('/observability', { timeout: 10000 });
        await page.waitForTimeout(1000);

        // Verify page header loaded
        await expect(page.getByRole('heading', { name: /Observability Engine/i })).toBeVisible();
        await expect(page.getByText('Continuous data health monitoring, alert thresholds, and automated cleansing queues.')).toBeVisible();

        // Verify roll-up metrics
        await expect(page.getByText('Threshold Breaches', { exact: true })).toBeVisible();
        await expect(page.getByText('3', { exact: true })).toBeVisible();

        // Verify Metric Stream
        await expect(page.getByRole('heading', { name: 'Continuous Monitoring & Alerting' })).toBeVisible();
        await expect(page.getByText('Null Value Spike Detected')).toBeVisible();
        await expect(page.getByText('Customer 360 - Gold')).toBeVisible();
        await expect(page.getByText('Latency Degradation identified')).toBeVisible();

        // Verify Health Scorecard
        await expect(page.getByRole('heading', { name: 'Data Health Scorecards' })).toBeVisible();
        await expect(page.getByText('Customer 360 Master')).toBeVisible();
        await expect(page.getByText('98.4%')).toBeVisible();
        await expect(page.getByText('Marketing Clickstream')).toBeVisible();

        // Verify Cleansing Queue
        await expect(page.getByRole('heading', { name: 'Automated Cleansing Queue' })).toBeVisible();
        await expect(page.getByText('Vendor Address Normalization')).toBeVisible();
        await expect(page.getByText('Regex Format / ZipCode Standardize')).toBeVisible();
        await expect(page.getByText('14,205')).toBeVisible();
    });
});
