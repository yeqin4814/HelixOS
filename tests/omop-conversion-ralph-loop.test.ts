import { test, expect } from '@playwright/test';

test.describe('OMOP Conversion Ralph Loop', () => {
    test('Operations Lead can execute full OMOP pipeline from Load to Verify', async ({ page }) => {
        // High-fidelity development loop for OMOP conversion pipeline.
        test.setTimeout(120000);
        
        // 1. Direct navigation to the module
        console.log("Navigating to OMOP conversion...");
        await page.goto('/omop-conversion');

        // Assume persona
        await page.evaluate(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'operations_lead');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        // 2. Refresh to apply persona
        await page.reload();
        
        // Verify we are on the page
        console.log("Verifying page content...");
        await expect(page.getByText(/Agentic/i).first()).toBeVisible({ timeout: 20000 });

        // 3. Stage 1: LOAD
        console.log("Selecting sample mode...");
        // Click the Sample File button
        const sampleBtn = page.getByRole('button', { name: /Sample File/i });
        await expect(sampleBtn).toBeVisible();
        await sampleBtn.click();
        
        console.log("Running Pre-flight validation...");
        const preflightBtn = page.getByRole('button', { name: /Run Pre-flight/i });
        await expect(preflightBtn).toBeVisible();
        await preflightBtn.click();
        // Wait for validation to finish (button will be enabled again)
        await expect(preflightBtn).toBeEnabled({ timeout: 10000 });

        console.log("Initializing...");
        await page.getByRole('button', { name: /Initialize/i }).click();

        // Wait for initialize to complete and button to toggle to 'Run Automap'
        const runBtn = page.getByRole('button', { name: /Run Automap/i });
        await expect(runBtn).toBeVisible({ timeout: 30000 });
        await runBtn.click();

        // Wait for suggestions to appear
        console.log("Waiting for mappings...");
        // The UI can surface equivalent ready states depending on pipeline version.
        await expect.poll(async () => {
            const mappingSuggestions = await page.getByText(/Mapping Suggestions/i).count();
            const fabricReady = await page.getByText(/Fabric Selection Ready|Mapping Ready|Suggestions Ready/i).count();
            return mappingSuggestions + fabricReady;
        }, { timeout: 35000 }).toBeGreaterThan(0);
        
        // Transition to TRANSFORM
        console.log("Moving to Transform...");
        await page.getByRole('button', { name: /Advance to Transformation/i }).click();

        // 5. Stage 3: TRANSFORM
        console.log("Generating logic...");
        // Look for the primary action button in Transform tab
        const generateBtn = page.getByTestId('start-logic-generation');
        await expect(generateBtn).toBeVisible({ timeout: 15000 });
        await generateBtn.click();

        // Wait for SQL logic to be drafted
        await expect(page.getByText(/SQL/i).first()).toBeVisible({ timeout: 20000 });

        console.log("Committing to Gold...");
        const commitBtn = page.getByRole('button', { name: /Commit/i });
        await expect(commitBtn).toBeVisible();
        await commitBtn.click();

        // Wait for persistence success
        await expect(page.getByText(/Persistence Sequence Successful/i)).toBeVisible({ timeout: 20000 });

        // Transition to VERIFY
        console.log("Moving to Verify...");
        await page.getByTestId('step-next').click();

        // 6. Stage 4: VERIFY
        console.log("Verifying output consistency...");
        const scanBtn = page.getByRole('button', { name: /Scan/i });
        await expect(scanBtn).toBeVisible();
        await scanBtn.click();

        // Final check
        await expect(page.getByText(/Ralph Loop Success/i).or(page.getByText(/QA Review/i))).toBeVisible();
        
        console.log("Ralph Loop Complete!");
    });
});
