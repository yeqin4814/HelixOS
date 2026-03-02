import { test, expect } from '@playwright/test';

test.describe('AI Registry Model Concierge', () => {

    test('should show Concierge to Business User and successfully process intent', async ({ page }) => {
        // Go to the registry
        await page.goto('http://localhost:3000/ai-model-registry');

        // Set Persona to Business User
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            window.location.reload();
        });

        // Trigger Concierge via Test ID
        const conciergeButton = page.getByTestId('concierge-trigger');
        await expect(conciergeButton).toBeVisible({ timeout: 15000 });
        await conciergeButton.click();

        // Verify Modal is visible
        await expect(page.locator('text=Model Context Support')).toBeVisible({ timeout: 10000 });

        // Enter intent
        const textarea = page.getByTestId('concierge-input');
        await textarea.fill('I need a low cost model');
        await page.getByTestId('submit-intent').click();

        // Wait for Synthesis and Results
        await expect(page.getByTestId('synthesis-complete')).toBeVisible({ timeout: 15000 });
        await expect(page.locator('text=Strategic Decision Engine')).toBeVisible();

        // Verify recommendations (GPT-4o Mini should be recommended for simple extraction)
        await expect(page.locator('text=GPT-4o Mini')).toBeVisible({ timeout: 15000 });
    });

    test('should NOT show Concierge to Admin persona', async ({ page }) => {
        await page.goto('http://localhost:3000/ai-model-registry');

        // Set Persona to Admin
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            window.location.reload();
        });

        // Concierge should be missing
        const concierge = page.getByTestId('concierge-trigger');
        await expect(concierge).not.toBeVisible();

        // Switch to Management View
        const viewToggle = page.getByTestId('view-toggle');
        await expect(viewToggle).toBeVisible();
        await viewToggle.click();

        // Technical view elements should be there (Trust Broker Intelligence card)
        // Dashboard cards might take a moment to load
        await expect(page.locator('text=Trust Broker Intelligence')).toBeVisible({ timeout: 20000 });
    });
});
