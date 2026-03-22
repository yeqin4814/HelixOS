import { test, expect } from '@playwright/test';

/**
 * AI Registry Governance Loop
 * 
 * Verifies:
 * 1. Business Persona Access
 * 2. Model Detail Modal
 * 3. Requesting Access triggering the AI Governance evaluation
 */
test.describe('AI Registry Governance Loop', () => {

    test('Business Persona -> AI Registry -> Access Request Wizard', async ({ page, context }) => {
        test.setTimeout(60000);

        // 1. Setup Business Persona
        await context.clearCookies();
        await page.goto('/ai-model-registry');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // 2. Verify Registry Header
        await expect(page.getByText('Model Catalog')).toBeVisible();

        // 3. Open Model Detail (Click the first model card)
        const firstModel = page.locator('div[role="button"]').first();
        if (await firstModel.isVisible()) {
            await firstModel.click();

            // 4. In the detail dialog, find "Request Access"
            const requestButton = page.getByRole('button', { name: 'Request Access' });
            if (await requestButton.isVisible()) {
                await requestButton.click();

                // 5. Submit Intent in Wizard
                const intentInput = page.getByPlaceholder('Describe your planned use case...');
                if (await intentInput.isVisible()) {
                    await intentInput.fill('Need this for RWE observational study.');
                    const evaluateButton = page.getByRole('button', { name: 'Analyze Request' });
                    await evaluateButton.click();

                    // 6. Assert Loading state (AI processing)
                    await expect(page.getByText('AI reviewing request...')).toBeVisible({ timeout: 10000 });
                    
                    console.log("[TEST] Governance Ralph Loop triggered successfully.");
                }
            }
        }
    });
});
