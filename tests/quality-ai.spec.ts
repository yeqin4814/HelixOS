import { test, expect } from '@playwright/test';

test('Quality Center Displays Overview', async ({ page }) => {
    await page.goto('/quality');
    await expect(page.getByRole('heading', { name: 'Quality Center' })).toBeVisible();

    // Check KPI cards (current design uses aggregate metrics, not individual rules)
    await expect(page.getByText('Average Quality Score')).toBeVisible();
    await expect(page.getByText('Critical Issues')).toBeVisible();

    // Check Data Incidents section
    await expect(page.getByText('Recent Data Incidents')).toBeVisible();
});

test('AI Registry Displays Models', async ({ page }) => {
    await page.goto('/ai-registry');
    await expect(page.getByRole('heading', { name: 'AI Governance Registry' })).toBeVisible();
    await expect(page.getByText('Clinical Trial Recruit Predictor')).toBeVisible();
    await expect(page.getByText('High Risk').first()).toBeVisible();
});
