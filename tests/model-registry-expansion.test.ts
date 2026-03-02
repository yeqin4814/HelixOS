import { test, expect } from '@playwright/test';

test.describe('AI Registry Life Sciences Expansion', () => {
    test('should recommend genomics models for genomics intent', async ({ page }) => {
        // Go to the registry
        await page.goto('http://localhost:3000/ai-model-registry');

        // Set Persona to Business User
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            window.location.reload();
        });

        // Trigger Concierge
        const conciergeButton = page.getByTestId('concierge-trigger');
        await expect(conciergeButton).toBeVisible({ timeout: 15000 });
        await conciergeButton.click();

        // Enter genomics intent
        const textarea = page.getByTestId('concierge-input');
        await textarea.fill('I need a model for genomics sequence design');
        await page.getByTestId('submit-intent').click();

        // Wait for results
        await expect(page.getByTestId('synthesis-complete')).toBeVisible({ timeout: 30000 });

        // Verify recommendation for Evo 2 (Specific heading check)
        await expect(page.getByRole('heading', { name: 'Evo 2', exact: true })).toBeVisible({ timeout: 15000 });
    });

    test('should recommend protein structure models for drug discovery intent', async ({ page }) => {
        // Go to the registry
        await page.goto('http://localhost:3000/ai-model-registry');

        // Set Persona to Business User
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            window.location.reload();
        });

        // Trigger Concierge
        const conciergeButton = page.getByTestId('concierge-trigger');
        await conciergeButton.click();

        // Enter drug discovery intent
        const textarea = page.getByTestId('concierge-input');
        await textarea.fill('Help me find a model for protein-ligand binding');
        await page.getByTestId('submit-intent').click();

        // Wait for results
        await expect(page.getByTestId('synthesis-complete')).toBeVisible({ timeout: 30000 });

        // Verify recommendation for AlphaFold 3 (Specific heading check)
        await expect(page.getByRole('heading', { name: 'AlphaFold 3', exact: true })).toBeVisible({ timeout: 15000 });
    });
});
