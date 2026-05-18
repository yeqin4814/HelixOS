import { test, expect } from '@playwright/test';

/**
 * Command Center Agentic KPI Ralph Loop
 * 
 * Verifies:
 * 1. Admin Persona Access
 * 2. KPI Concierge Trigger
 * 3. Mock Agentic "Synthesizing" Loop interaction
 */
test.describe('Command Center Ralph Loop', () => {

    test('Admin Persona -> Command Center -> KPI Concierge', async ({ page, context }) => {
        test.setTimeout(60000);

        // 1. Setup Admin Persona
        await context.clearCookies();
        await page.goto('/command-center');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('networkidle');

        // 2. Verify current page header
        await expect(page.getByRole('heading', { name: 'Governance' })).toBeVisible();

        // 3. Open KPI Concierge
        const kpiButton = page.getByTestId('kpi-concierge-trigger');
        await expect(kpiButton).toBeVisible();
        await kpiButton.click();

        // 4. Verify Welcome state
        await expect(page.getByText('Ask anything about your')).toBeVisible();

        // 5. Send an Intent
        const input = page.locator('textarea');
        await input.fill("Why did the quality score drop?");
        
        const sendButton = page.locator('button:has(svg.lucide-send)');
        await sendButton.click();

        // 6. Assert "Synthesizing" mock transitions (Agentic Loading State)
        await expect(page.getByText('Parsing Query...')).toBeVisible();
        await expect(page.getByText('Compiling Narrative...')).toBeVisible({ timeout: 5000 });
        
        // 7. Verify Results display
        await expect(page.getByRole('heading', { name: 'KPI Analysis Complete' })).toBeVisible({ timeout: 5000 });
        await expect(page.getByText('Dimensional Breakdown')).toBeVisible();

        console.log("[TEST] KPI Concierge Ralph Loop verified successfully.");
    });
});
