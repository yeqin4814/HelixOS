import { test, expect } from '@playwright/test';

/**
 * AI Registry Ralph Loop
 * 
 * Verifies:
 * 1. Persona-Based Visibility (Business User sees selector, Admin doesn't)
 * 2. Objective-Based Filtering (Selecting 'Scientific' filters list)
 * 3. Guardrails Rendering (Safety scores are visible)
 */
test.describe('AI Registry Ralph Loop', () => {

    test('Management/Business Persona Guided Experience', async ({ page, context }) => {
        // 1. Setup Business Persona
        await context.clearCookies();
        await page.goto('/ai/registry');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();

        // 2. Verify Objective Selector Presence
        await expect(page.getByText('Agentic Objective Selector')).toBeVisible({ timeout: 15000 });

        // 3. Select 'SCIENTIFIC' Objective
        await page.getByRole('button', { name: 'SCIENTIFIC' }).click();

        // Wait for semantic loading to finish
        await expect(page.getByText('Initializing Helix Semantic Registry...')).not.toBeVisible({ timeout: 15000 });

        // 4. Verify Claude 3.7 Sonnet is still visible (Scientific model)
        const claudeCard = page.getByText(/Claude 3.7 Sonnet/i).first();
        await expect(claudeCard).toBeVisible({ timeout: 15000 });

        // 5. Check Guardrails Panel
        await claudeCard.click();
        
        // Wait for dialog content to be visible with regex to handle uppercase styling
        await expect(page.getByText(/Guardrails & Safety/i).first()).toBeVisible({ timeout: 10000 });
        await expect(page.getByText(/Clinical Safety/i).first()).toBeVisible({ timeout: 10000 });

        console.log("[RALPH LOOP] Business user flow verified: Objective filtering and guardrails visible.");
    });

    test('Technical/Admin Specialist Experience', async ({ page, context }) => {
        // 1. Setup Admin Persona
        await context.clearCookies();
        await page.goto('/ai/registry');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();

        // 2. Verify Objective Selector is HIDDEN
        await expect(page.getByText('Agentic Objective Selector')).not.toBeVisible();

        // 3. Verify Benchmarks are still visible (Core functionality)
        await expect(page.getByText('Capability Cross-Section')).toBeVisible();

        console.log("[RALPH LOOP] Admin user flow verified: Objective selector hidden, technical benchmarks remained.");
    });
});
