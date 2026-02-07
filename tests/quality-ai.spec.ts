import { test, expect } from '@playwright/test';

test('Quality Center Displays Rules', async ({ page }) => {
    await page.goto('/quality');
    await expect(page.getByRole('heading', { name: 'Quality Center' })).toBeVisible();
    await expect(page.getByText('Patient ID Completeness')).toBeVisible();
    await expect(page.getByText('Score: 99.8%')).toBeVisible();
});

test('AI Registry Displays Models', async ({ page }) => {
    await page.goto('/ai-registry');
    await expect(page.getByRole('heading', { name: 'AI Governance Registry' })).toBeVisible();
    await expect(page.getByText('Clinical Trial Recruit Predictor')).toBeVisible();
    await expect(page.getByText('High Risk').first()).toBeVisible();
});
