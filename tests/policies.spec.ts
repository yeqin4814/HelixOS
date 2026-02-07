import { test, expect } from '@playwright/test';

test('Policy Center Loads Policies and Filters', async ({ page }) => {
    await page.goto('/policies');

    await expect(page.getByRole('heading', { name: 'Policy Center' })).toBeVisible();

    // Check Mock Polices
    await expect(page.getByText('Global Data Retention Standard')).toBeVisible();
    await expect(page.getByText('EU AI Act Compliance Framework')).toBeVisible();

    // Check Status Badges
    await expect(page.getByText('Active').first()).toBeVisible();
    await expect(page.getByText('Draft').first()).toBeVisible();
});
