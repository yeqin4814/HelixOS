import { test, expect } from '@playwright/test';

test('Insights route isolates child failures and keeps shell available', async ({ page }) => {
    await page.goto('/insights?routeResilienceFail=insights');

    await expect(page.getByRole('heading', { name: 'Insights is running in safe mode' })).toBeVisible();
    await expect(page.getByText('Route Resilience')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload route' })).toBeVisible();
});

test('Evidence Center route isolates child failures and keeps shell available', async ({ page }) => {
    await page.goto('/evidence-center?routeResilienceFail=evidence-center');

    await expect(page.getByRole('heading', { name: 'Evidence Center is running in safe mode' })).toBeVisible();
    await expect(page.getByText('Route Resilience')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload route' })).toBeVisible();
});

test('Command Center route isolates child failures and keeps shell available', async ({ page }) => {
    await page.goto('/command-center?routeResilienceFail=command-center');

    await expect(page.getByRole('heading', { name: 'Command Center is running in safe mode' })).toBeVisible();
    await expect(page.getByText('Route Resilience')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload route' })).toBeVisible();
});

test('Marketplace route isolates child failures and keeps shell available', async ({ page }) => {
    await page.goto('/marketplace?routeResilienceFail=marketplace');

    await expect(page.getByRole('heading', { name: 'Marketplace is running in safe mode' })).toBeVisible();
    await expect(page.getByText('Route Resilience')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload route' })).toBeVisible();
});
