import { test, expect } from '@playwright/test';

test.describe('Evidence Center Ralph Loop Test', () => {
    test.beforeEach(async ({ page }) => {
        // Set standard viewport
        await page.setViewportSize({ width: 1440, height: 1080 });
        
        // Inject localStorage BEFORE hydration starts
        // Use business_user as operations_lead is blocked by PersonaGuard in layout
        await page.addInitScript(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_evidence_mode', 'regulator');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });
        
        // Navigate directly to Evidence Center Workbench
        await page.goto('/evidence-center?launch=true', { waitUntil: 'networkidle' });
    });

    test('End-to-End Causal Inference and Evidence Gap Remediation', async ({ page }) => {
        test.setTimeout(90000);

        console.log("[TEST] Verifying Evidence Center loading...");
        
        // Wait for root component
        const root = page.getByTestId('evidence-center-root');
        await expect(root).toBeVisible({ timeout: 30000 });
        
        // Wait for secondary sidebar
        const sidebar = page.getByTestId('evidence-sidebar');
        await expect(sidebar).toBeVisible({ timeout: 15000 });
        
        // Verify we are in Regulator mode (or whatever default the business_user gets)
        // Note: business_user might default to 'general' if not set
        await expect(page.getByText(/Evidence Center/i).first()).toBeVisible({ timeout: 10000 });

        console.log("[TEST] Sidebar and Workspace ready.");

        // 2. Causal Inference Analysis Loop
        console.log("[TEST] Testing Causal Inference Engine...");
        await page.getByTestId('tab-causal').click();
        
        // Verify Inference Engine header
        await expect(page.getByText(/Inference Engine/i).first()).toBeVisible({ timeout: 15000 });
        
        // Find Execute button in Configurator
        const executeBtn = page.getByTestId('execute-model-button');
        await expect(executeBtn).toBeVisible({ timeout: 10000 });
        
        // Run Analysis
        await executeBtn.click();
        console.log("[TEST] Running analysis...");
        
        // Wait for execution state
        await expect(page.getByText(/Executing TTE.../i)).toBeVisible({ timeout: 10000 });
        
        // Wait for result
        const resultBadge = page.getByTestId('analysis-result-badge');
        await expect(resultBadge).toBeVisible({ timeout: 20000 });
        await expect(resultBadge).toContainText(/Significant/i);
        await expect(page.getByText(/Cox-PH Survival/i)).toBeVisible();

        const generateReportBtn = page.getByTestId('generate-report-button');
        await expect(generateReportBtn).toBeVisible();
        await generateReportBtn.click();
        
        // 3. Evidence Gap Remediation Loop
        console.log("[TEST] Testing Evidence Desk (Gap Hub)...");
        await page.getByTestId('tab-gaps').click();
        
        // Check for gaps
        await expect(page.getByTestId('gap-card-0')).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Missing PD-L1 Status/i)).toBeVisible();
        
        // Invoke Remediation
        const remediateBtn = page.getByTestId('remediate-button');
        await expect(remediateBtn).toBeVisible();
        await remediateBtn.click();
        
        console.log("[TEST] Invoking remediation loop...");
        await expect(page.getByText(/Initializing Loop.../i)).toBeVisible();
        
        // Wait for completion
        await expect(page.getByRole('button', { name: /Loop Active/i })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Remediation loop active/i).first()).toBeVisible();
        
        // Verify intensity map update (82 -> 95)
        await expect(page.getByText(/95%/)).toBeVisible();
        
        console.log("[TEST] Ralph Loop Test PASSED!");
    });
});
