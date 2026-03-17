import { test, expect } from '@playwright/test';

/**
 * Protocol Engine Loop Test
 * 
 * Verifies the APA workflow:
 * 1. Protocol Creation
 * 2. PICO Authoring
 * 3. Feasibility Ping
 * 4. Methodological Lock
 */
test.describe('Protocol Engine Workflow Loop', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/protocol-engine');
        await page.evaluate(() => {
            sessionStorage.setItem('helix_demo_role', 'admin');
            sessionStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
    });

    test('Authoring -> Feasibility -> Lock', async ({ page }) => {
        test.setTimeout(60000);

        // 0. Navigate to Canvas from Dashboard
        await page.waitForLoadState('networkidle');
        const openCanvasBtn = page.getByText(/Open Authoring Canvas/i);
        await expect(openCanvasBtn).toBeVisible({ timeout: 10000 });
        await openCanvasBtn.click({ force: true });
        await page.waitForURL(/\/protocol-engine\/canvas/);

        // 1. Create New Protocol
        const createBtn = page.getByRole('button', { name: /New Protocol/i });
        await expect(createBtn).toBeVisible({ timeout: 10000 });
        await createBtn.click();

        // 2. Authoring Canvas Visibility
        await expect(page.locator('input[name="protocol-title"]')).toBeVisible();
        await page.locator('input[name="protocol-title"]').fill('Ralph Loop: SGLT2 Inhibitors in HFpEF');

        // 3. Fill PICO
        await page.locator('#pico-population').fill('Patients with HFpEF and EF > 40%');
        await page.locator('#pico-intervention').fill('SGLT2 inhibitors (Empagliflozin/Dapagliflozin)');
        await page.locator('#pico-comparison').fill('Standard of care / Placebo');
        await page.locator('#pico-outcome').fill('CV death and heart failure hospitalization');

        // 4. Feasibility Ping
        const feasibilityBtn = page.getByRole('button', { name: /Feasibility Ping/i });
        await expect(feasibilityBtn).toBeVisible();
        await feasibilityBtn.click();
        
        // Wait for grounding links to update (simulated)
        await expect(page.getByText(/Knowledge Grounding/i)).toBeVisible();
        await expect(page.getByText(/3 Sources Found/i)).toBeVisible();

        // 5. Methodological Lock
        const lockBtn = page.getByRole('button', { name: /Validate & Lock PICO/i });
        await expect(lockBtn).toBeVisible({ timeout: 10000 });
        await lockBtn.click({ force: true });

        // 6. Verify Validated State
        try {
            await expect(page.getByText(/Methodological Lock/i)).toBeVisible({ timeout: 15000 });
            await expect(page.getByRole('heading', { name: /Validated/i })).toBeVisible({ timeout: 15000 });
            await expect(page.getByText(/Drafting methodology based on validated PICO/i)).toBeVisible({ timeout: 10000 });
        } catch (error) {
            await page.screenshot({ path: 'test-results/protocol-engine-fail.png' });
            throw error;
        }
    });
});
