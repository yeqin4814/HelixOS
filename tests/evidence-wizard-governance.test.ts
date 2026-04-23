import { test, expect } from '@playwright/test';

test.describe('Evidence Center Wizard & Governance Loop', () => {
    test.beforeEach(async ({ page }) => {
        // Set standard viewport
        await page.setViewportSize({ width: 1440, height: 1080 });
        
        await page.addInitScript(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'scientist');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });
        
        // Navigate directly to New Study Wizard
        await page.goto('/evidence-center/studies/new', { waitUntil: 'domcontentloaded' });
    });

    test('Conditional Governance Rendering based on Study Grade', async ({ page }) => {
        test.setTimeout(120000);

        console.log("[TEST] Verifying Wizard loading...");
        await expect(page.getByText(/Study Classification/i)).toBeVisible({ timeout: 15000 });

        // 1. Select Exploratory Grade & Fill Hypothesis (both in Step 0)
        console.log("[TEST] Selecting Exploratory Grade & Filling Hypothesis...");
        await page.getByText(/Agile Discovery/i).click();
        
        const chatInput = page.getByPlaceholder(/Define/i);
        await chatInput.fill('Testing exploratory governance track.');
        await page.getByRole('button', { name: /Transmit/i }).click();
        await page.waitForTimeout(1000); 

        await page.getByRole('button', { name: /Next Phase/i }).click(); // 0 -> 1

        // 3. Skip through In Silico, Analytics and Data (Step 1, 2, 3)
        console.log("[TEST] Navigating to Governance...");
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 1 -> 2
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 2 -> 3
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 3 -> 4

        // 4. Verify Exploratory Governance UI
        console.log("[TEST] Verifying Agile Governance UI...");
        await expect(page.getByText(/Agile Research Track/i)).toBeVisible({ timeout: 10000 });
        await expect(page.getByText(/Rapid Execution/i)).toBeVisible();

        // 5. Go Back and Change Grade
        console.log("[TEST] Switching to Regulatory Grade...");
        // Click Step 0 in the progress indicator or just go back
        await page.getByRole('button', { name: /Back/i }).click(); // 4 -> 3
        await page.getByRole('button', { name: /Back/i }).click(); // 3 -> 2
        await page.getByRole('button', { name: /Back/i }).click(); // 2 -> 1
        await page.getByRole('button', { name: /Back/i }).click(); // 1 -> 0

        await page.getByText(/Evidence Submission/i).click();
        await chatInput.fill('Testing regulatory governance track.');
        await page.getByRole('button', { name: /Transmit/i }).click();
        await page.waitForTimeout(1000);

        // Navigate forward again
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 0 -> 1
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 1 -> 2
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 2 -> 3
        await page.getByRole('button', { name: /Next Phase/i }).click(); // 3 -> 4

        // 6. Verify Regulatory Governance UI
        console.log("[TEST] Verifying Regulatory Governance UI...");
        await expect(page.getByText(/Regulatory Governance & Clean Room/i)).toBeVisible({ timeout: 10000 });
        await expect(page.getByText(/Protocol Manifest/i)).toBeVisible();
        await expect(page.getByText(/REGULATORY GRADE/i)).toBeVisible();

        console.log("[TEST] Ralph Loop Governance Test PASSED!");
    });
});
