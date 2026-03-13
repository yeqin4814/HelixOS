import { test, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

test.describe('OMOP Hardening Loop Test', () => {
    const testCsvPath = path.join(process.cwd(), 'tests', 'hardening_test_data.csv');

    test.beforeAll(() => {
        // Create synthetic CSV with variable column names and specific codes
        const csvContent = 
"PatientID,EventDate,Term_Type,Clinical_Term,Value\n" +
"P001,2023-01-01,Condition,Unspecified atrial fibrillation (I48.91),120\n" +
"P002,2023-02-01,Condition,Hyperlipidemia (E78.5),200\n" +
"P003,2023-03-01,Condition,Type 2 diabetes mellitus (E11.9),150\n" +
"P004,2023-04-01,Drug,Metoprolol Tartrate 50 MG Oral Tablet,1\n" +
"P005,2023-05-01,Drug,Atorvastatin 20 MG Oral Tablet,1\n";
        fs.writeFileSync(testCsvPath, csvContent);
    });

    test.afterAll(() => {
        if (fs.existsSync(testCsvPath)) {
            // fs.unlinkSync(testCsvPath); // Keep for debugging if needed, or cleanup
        }
    });

    test('OMOP Hardening: Schema Mapping and Concept Grounding', async ({ page }) => {
        test.setTimeout(180000);
        
        // 1. Setup Session
        await page.goto('/omop-conversion');
        await page.evaluate(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'operations_lead');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });
        await page.reload();

        // 2. Upload Hardening CSV
        console.log("[TEST] Uploading hardening test data...");
        // First click the Upload Data card to show the upload area
        await page.getByText(/Upload Data/i).click();

        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByText(/Drop clinical datasets here/i).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles(testCsvPath);

        // Wait for upload processing
        await page.waitForTimeout(3000);
        
        // After upload, we need to Initialize if not auto-initialized
        const initBtn = page.getByRole('button', { name: /Initialize/i });
        if (await initBtn.isVisible()) {
            await initBtn.click();
        }

        await expect(page.getByPlaceholder(/Initialize context/i)).toHaveValue(/upld_hardening_test_data/i);
        
        // Wait for rows to be indexed
        console.log("[TEST] Waiting for rows to be indexed...");
        await expect(page.getByText(/Row 1/i)).toBeVisible({ timeout: 10000 });

        // 4. Run Automap Batch
        console.log("[TEST] Running Cartographer Batch...");
        const runBtn = page.getByRole('button', { name: /Run Automap/i });
        await expect(runBtn).toBeEnabled();
        await runBtn.click();

        // Wait for mapping to complete (should process all 3 codes)
        console.log("[TEST] Waiting for Batch Mapping results...");
        // This can take a while as it calls the LLM/Athena for each code
        try {
            await expect(page.getByText(/Atrial fibrillation/i).first()).toBeVisible({ timeout: 90000 });
        } catch (e) {
            await page.screenshot({ path: 'tests/debug_mapping_fail.png' });
            throw e;
        }
        
        // 5. Verify Grounding Accuracy for hardening codes
        console.log("[TEST] Verifying grounded concepts...");
        
        // Atrial Fibrillation (from I48.91)
        await expect(page.getByText(/AI Recommended Alignment/i).first()).toBeVisible();
        await expect(page.getByText(/Domain: Condition/i).first()).toBeVisible();
        
        // Hyperlipidemia (from E78.5)
        await expect(page.getByText(/Hyperlipidemia/i).first()).toBeVisible();
        
        // Type 2 Diabetes (from E11.9)
        await expect(page.getByText(/Type 2 Diabetes Mellitus/i).first()).toBeVisible();

        // 6. Verify Rationale presence
        await expect(page.locator('.text-xs', { hasText: /AI Recommended Alignment|Manual Override/i }).first()).toBeVisible();
        console.log("[TEST] Mappings verified.");

        // 7. Test Transformation Generation
        console.log("[TEST] Navigating to Transformations...");
        await page.getByRole('button', { name: 'Next', exact: true }).click();
        
        await expect(page.getByRole('heading', { name: /OMOP Transformation Pipeline/i })).toBeVisible();
        
        const generateBtn = page.getByRole('button', { name: /Start Logic Generation/i });
        await generateBtn.click();
        
        // Wait for SQL/JSON views to appear
        await expect(page.getByText(/CONDITION_OCCURRENCE/i).first()).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/DRUG_EXPOSURE/i).first()).toBeVisible();

        // 8. Screenshot for final validation
        await page.screenshot({ path: 'tests/hardening_loop_pass.png' });

        console.log("[TEST] OMOP Hardening Loop Completed Successfully!");
    });
});
