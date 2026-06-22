import { test, expect } from '@playwright/test';

test('Quality Center Displays Overview', async ({ page }) => {
    await page.goto('/quality');
    const launcher = page.getByRole('region', { name: 'Quality Center launcher' });
    await expect(launcher).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What should we measure today?' })).toBeVisible();

    // Check launcher controls and pulse strip
    await expect(page.getByRole('button', { name: 'Quality Agent' })).toBeVisible();
    await expect(launcher.getByText('Trust Index')).toBeVisible();
    await expect(launcher.getByText('Open Issues')).toBeVisible();
});

test('AI Registry Displays Models', async ({ page }) => {
    await page.goto('/ai-model-registry');
    await expect(page.getByRole('heading', { name: /AI Model\s*Registry/i })).toBeVisible();
    await expect(page.getByPlaceholder('Search models…')).toBeVisible();
    await expect(page.getByText('Risk Level')).toBeVisible();
});
