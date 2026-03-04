import { test, expect } from '@playwright/test';

/**
 * JARVIS Theater Ralph Loop
 * 
 * Verifies the end-to-end command loop for the JARVIS Voice Agent:
 * 1. Persona Initialization (CDO Access)
 * 2. Theater Activation (Activation Gesture)
 * 3. Command Simulation (Directive Processing)
 * 4. AI Feedback Loop (Briefing Generation)
 */
test.describe('JARVIS Theater Ralph Loop', () => {

    test('CDO Activates JARVIS -> Directives -> Intelligence Cards', async ({ page }) => {
        test.setTimeout(120000);

        // 1. Initialize CDO Persona
        console.log("[TEST] Initializing CDO persona...");
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem('helix_demo_role', 'cdo');
            localStorage.setItem('helix_session_unlocked', 'true');
        });

        await page.goto('/CDO');
        await page.waitForLoadState('networkidle');

        // 2. Verify PersonaGuard authorized access to CDO Hub
        console.log("[TEST] Verifying CDO Hub access...");
        const jarvisCore = page.locator('button[aria-label="Activate JARVIS Theater"]');
        await expect(jarvisCore).toBeVisible({ timeout: 15000 });

        // 3. Activate JARVIS Theater via Helix Core click
        console.log("[TEST] Activating JARVIS Theater...");
        await jarvisCore.click();

        // 4. Verify Theater Overlay is open
        await expect(page.getByTestId('jarvis-hud-ticker')).toBeVisible({ timeout: 5000 });
        await expect(page.getByText(/Theater Active/i)).toBeVisible({ timeout: 5000 });

        // 5. Navigate to Voice Mode
        console.log("[TEST] Switching to Voice Command mode...");
        const voiceTab = page.locator('button span', { hasText: /^Voice$/i }).first();
        await expect(voiceTab).toBeVisible({ timeout: 5000 });
        await voiceTab.click();

        // 6. Verify voice fallback and suggestions are visible
        await expect(page.getByText(/Try saying/i)).toBeVisible({ timeout: 5000 });

        // 7. Simulate a Command Input via suggestion button
        console.log("[TEST] Simulating CDO Directive: 'What's my biggest risk today?'");
        const suggestionBtn = page.getByRole('button', { name: /biggest risk/i });
        await expect(suggestionBtn).toBeVisible({ timeout: 5000 });
        await suggestionBtn.click();

        // 8. Wait for the view to transition and cached briefing cards to appear
        // With cached briefing, MOCK_DAILY_BRIEFING cards render immediately in the
        // BriefingView (either main or contextual voice briefing)
        console.log("[TEST] Waiting for Intelligence Cards...");
        const cardTitle = page.locator('[data-testid^="briefing-card-"]').first();
        await expect(cardTitle).toBeVisible({ timeout: 30000 });

        // 9. Verify cards are present (cached or LLM-generated)
        const count = await page.locator('[data-testid^="briefing-card-"]').count();
        console.log(`[TEST] Result: ${count} Intelligence Cards visible.`);
        expect(count).toBeGreaterThan(0);

        // 10. Verify Audio Feedback toggle is visible
        const speakerBtn = page.locator('button[title*="Voice Feedback"]');
        await expect(speakerBtn).toBeVisible();

        console.log("[TEST] JARVIS Ralph Loop successfully verified.");
    });

    test('Persona Lockdown: Business User cannot enter JARVIS Theater', async ({ page }) => {
        test.setTimeout(30000);

        // 0. Set business_user persona on the root domain
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.clear();
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });

        // 1. Navigate to restricted CDO zone
        console.log("[TEST] Navigating to CDO Hub as Business User...");
        await page.goto('/CDO');
        await page.waitForLoadState('networkidle');

        // 2. Verify at least ONE "Restricted Access" heading is visible
        // The CDO page has 3 PersonaGuard zones; we only need at least one to show the lockdown
        console.log("[TEST] Verifying access lockdown...");
        const restrictedHeadings = page.locator('h2', { hasText: /Restricted Access/i });
        // Use .first() to avoid strict mode errors with multiple matches
        await expect(restrictedHeadings.first()).toBeVisible({ timeout: 15000 });

        // 3. Verify JARVIS core button is NOT visible (it's inside PersonaGuard)
        const jarvisCore = page.locator('button[aria-label="Activate JARVIS Theater"]');
        await expect(jarvisCore).not.toBeVisible();

        console.log("[TEST] Persona Lockdown verified: Business User blocked from CDO Theater.");
    });
});
