import { test, expect } from '@playwright/test';

test.describe('Research Notebook', () => {
    test('should load the research notebook page', async ({ page }) => {
        await page.goto('/research-notebook');
        
        // Check for the sidebar toggle button
        const toggleBtn = page.getByRole('button', { name: /Open Discovery Sidebar/i }).or(page.locator('button:has(svg.lucide-panel-left-close)'));
        await expect(toggleBtn).toBeVisible();
        
        // Verify Workbench Header
        await expect(page.getByText(/Synthesis Workbench/i)).toBeVisible();
        
        // Verify Active Territory select
        await expect(page.getByText(/Active Territory:/)).toBeVisible();
    });

    test('should show research components after initialization', async ({ page }) => {
        await page.goto('/research-notebook');
        
        // If no collection, it shows initialize workbench
        const initText = page.getByText(/Initialize Your Workbench/i);
        const hasInitText = await initText.isVisible();
        
        if (hasInitText) {
            // Click New Territory button
            await page.getByRole('button', { name: /New Territory/i }).click();
            await expect(page.getByRole('heading', { name: /Initialize New Territory/i })).toBeVisible();
        } else {
            // Check for the active collection name
            await expect(page.locator('h1.font-black')).toBeVisible();
        }
    });
});
