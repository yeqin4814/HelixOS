import { test, expect } from '@playwright/test';

test.describe('Research Notebook', () => {
    test.beforeEach(async ({ page }) => {
        // Force the system to be unlocked for the smoke test
        await page.goto('/research-notebook');
        await page.evaluate(() => {
            sessionStorage.clear();
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });
        await page.reload();
    });

    test('should load the research notebook page', async ({ page }) => {
        // Verify Page Header Branding
        await expect(page.getByRole('heading', { name: /Research Notebook/i })).toBeVisible();
        await expect(page.getByText(/Think Bigger, Search Faster/i)).toBeVisible();
        
        // Verify Notebook Selector (based on screenshot, it says ACTIVE NOTEBOOK)
        await expect(page.getByRole('button', { name: /Active Notebook/i }).or(page.locator('button:has-text("Notebook")'))).toBeVisible();
    });

    test('should show research components after initialization', async ({ page }) => {
        await page.goto('/research-notebook');
        
        // If no notebook is active, it shows the empty state CTA in the Discover tab
        const selectPrompt = page.getByText(/Select or create a notebook from the header/i);
        const hasSelectPrompt = await selectPrompt.isVisible();
        
        if (hasSelectPrompt) {
            // Check for the Notebook Selector to trigger initialization
            await page.getByRole('button', { name: /Select Notebook/i }).click();
            await expect(page.getByText(/Your Research Notebooks/i)).toBeVisible();
        } else {
            // Check for the active notebook name in the h1 (branding)
            await expect(page.locator('h1.font-bold')).toBeVisible();
        }
    });
});
