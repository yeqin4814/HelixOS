import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * OMOP Ralph Loop (Pinchtab)
 * 
 * Verifies the production-grade conversion pipeline:
 * 1. Load (IngestionService)
 * 2. Map (ClinicalMapper) 
 * 3. Transform (ProvisioningService/LineageService)
 * 4. Verify (QualityChecker)
 */
test.describe('OMOP Ralph Loop - High Fidelity Verification', () => {
    const csvPath = path.join(process.cwd(), 'tests', 'fixtures', 'omop_ralph_test.csv');

    test.beforeAll(async () => {
        if (!fs.existsSync(path.dirname(csvPath))) {
            fs.mkdirSync(path.dirname(csvPath), { recursive: true });
        }
        
        const csvContent = 
`patient_id,visit_date_utc,clinical_code,display_name,result_value,system_unit
P-RALPH-01,2024-04-01 09:00:00,C34.1,Malignant neoplasm of upper lobe,0,
P-RALPH-01,2024-04-01 09:30:00,2339-0,Glucose [Mass/volume] in Blood,115,mg/dL
P-RALPH-02,2024-04-01 10:00:00,E11.9,Type 2 diabetes mellitus,0,
P-RALPH-02,2024-04-01 10:00:00,VAF,BRCA1 Mutation VAF,0.45,percent`;

        fs.writeFileSync(csvPath, csvContent);
    });

    test('End-to-End Pipeline Hardening Verification', async ({ page }) => {
        test.setTimeout(180000);
        
        // Use baseURL if provided in playwright.config, otherwise default to localhost:3000
        await page.goto('http://localhost:3000/omop-conversion');

        // Bypassing auth/session for hardening loop
        await page.evaluate(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'operations_lead');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        await page.reload({ waitUntil: 'load' });
        await page.waitForTimeout(3000);

        // --- STAGE 1: LOAD ---
        console.log("[RALPH] Testing IngestionService (LOAD)...");
        await page.getByText(/Upload Data/i).click();
        
        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByText(/Drop clinical datasets here/i).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles(csvPath);

        await expect(page.getByText(/Total Records/i)).toBeVisible({ timeout: 20000 });
        await expect(page.getByText(/P-RALPH-01/i)).toBeVisible();

        // --- STAGE 2: MAP ---
        console.log("[RALPH] Testing ClinicalMapper (MAP)...");
        await page.getByRole('button', { name: /Run Automap/i }).click();

        // Wait for RAG-based grounding to finish
        await expect(page.getByText(/AI Recommended Alignment/i).first()).toBeVisible({ timeout: 30000 });
        
        // Confirm first mapping to move forward
        const confirmBtn = page.locator('button:contains("Confirm"), button:contains("Approve")').first();
        await confirmBtn.waitFor({ state: 'visible' });
        await confirmBtn.click();
        await page.waitForTimeout(1000);

        // --- STAGE 3: TRANSFORM ---
        console.log("[RALPH] Testing Provisioning & Transform (TRANSFORM)...");
        await page.locator('button:has-text("Next")').first().click();
        await expect(page.getByText(/OMOP Transformation Pipeline/i)).toBeVisible({ timeout: 20000 });

        await page.getByRole('button', { name: /Start Logic Generation/i }).click();
        
        // Verify targeted tables are provisioned
        await expect(page.getByText(/Condition/i).first()).toBeVisible({ timeout: 30000 });
        await expect(page.getByText(/Measurement/i).first()).toBeVisible({ timeout: 30000 });

        await page.getByRole('button', { name: /Commit to Gold Lakehouse/i }).click();
        await expect(page.getByText(/Persistence Sequence Successful/i)).toBeVisible({ timeout: 30000 });

        // --- STAGE 4: VERIFY ---
        console.log("[RALPH] Testing QualityChecker (VERIFY)...");
        await page.getByRole('button', { name: /Proceed to QA Review/i }).click();

        await expect(page.getByRole('heading', { name: /QA Review/i })).toBeVisible({ timeout: 15000 });
        await page.getByRole('button', { name: /Refresh Sample Set/i }).click();

        // Final Evidence: Verify the record exists in the Gold layer
        await expect(page.getByText(/Malignant neoplasm/i).first()).toBeVisible({ timeout: 20000 });
        
        // Take proof screenshot
        await page.screenshot({ path: 'omop-verify.png', fullPage: true });
        console.log("[RALPH] Verification screenshot captured: omop-verify.png");
        console.log("[RALPH] LOOP COMPLETE - PIPELINE HARDENED.");
    });
});
