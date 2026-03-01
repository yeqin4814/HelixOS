import { test, expect } from '@playwright/test';

test('Quality Center Displays Overview', async ({ page }) => {
    await page.goto('/quality');
    await expect(page.getByRole('heading', { name: 'Quality Center' })).toBeVisible();

    // Check KPI cards and current quality sections
    await expect(page.getByText('Trust Score Index')).toBeVisible();
    await expect(page.getByText('Certified Assets')).toBeVisible();
    await expect(page.getByText('Model Trust & Safety')).toBeVisible();

    // Check remediation/feed section
    await expect(page.getByText('Remediation Workspace')).toBeVisible();
});

test('AI Registry Displays Models', async ({ page }) => {
    await page.goto('/ai-model-registry');
    await expect(page.getByRole('heading', { name: 'AI Model Registry' })).toBeVisible();
    await expect(page.getByPlaceholder('Search models…')).toBeVisible();
    await expect(page.getByText('Risk Level')).toBeVisible();
});
