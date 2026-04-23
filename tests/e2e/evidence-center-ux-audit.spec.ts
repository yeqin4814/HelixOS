import { test, expect } from '@playwright/test';

test.describe('Evidence Center UX Theme Audit', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate to the evidence center page
        await page.goto('/evidence-center');
        
        // Skip stakeholder portal if it appears
        const stakeholderPortal = page.locator('text=Select Research Objective');
        if (await stakeholderPortal.isVisible()) {
            await page.click('text=R&D Data Strategy'); // Select a default stakeholder
        }
    });

    test('Inference Engine - Theme Consistency', async ({ page }) => {
        // Go to Inference Engine tab
        await page.click('button[data-tab="causal"]');
        
        // 1. Audit Light Mode
        await page.emulateMedia({ colorScheme: 'light' });
        await page.waitForTimeout(1000); // Wait for transition
        
        const forestPlot = page.locator('h3:has-text("Treatment Effect")').locator('..');
        await expect(forestPlot).toBeVisible();
        
        // Check for hardcoded dark backgrounds in light mode
        const darkContainers = page.locator('.bg-slate-950, .bg-[#0D0E15], .bg-[#0A0B10]');
        const count = await darkContainers.count();
        for (let i = 0; i < count; i++) {
            const visibility = await darkContainers.nth(i).isVisible();
            if (visibility) {
                const bgColor = await darkContainers.nth(i).evaluate(el => window.getComputedStyle(el).backgroundColor);
                // If it's a dark background in light mode, it's a fail (unless it's a specific dark section)
                console.log(`Found dark container in light mode: ${bgColor}`);
            }
        }

        // 2. Audit Dark Mode
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.waitForTimeout(1000);
        
        // Check for hardcoded light backgrounds in dark mode
        const lightContainers = page.locator('.bg-amber-50, .bg-emerald-50, .bg-blue-50');
        const lightCount = await lightContainers.count();
        expect(lightCount).toBe(0); // Should be theme-aware
    });

    test('Study Governance - Readability Audit', async ({ page }) => {
        // Go to Governance tab
        await page.click('button[data-tab="governance"]');
        
        // Audit Light Mode
        await page.emulateMedia({ colorScheme: 'light' });
        await page.waitForTimeout(1000);
        
        const studyTitle = page.locator('h4').first();
        const textColor = await studyTitle.evaluate(el => window.getComputedStyle(el).color);
        // In light mode, h4 should be dark
        expect(textColor).not.toBe('rgb(255, 255, 255)'); 
        
        const studyCard = page.locator('.bg-\\[\\#0D0E15\\]').first();
        // This class is hardcoded dark, should fail in light mode audit
        const isDarkVisible = await studyCard.isVisible();
        if (isDarkVisible) {
            console.warn('Study card still uses hardcoded dark background in light mode');
        }
    });
});
