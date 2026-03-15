import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('OMOP Hardening & Schema Verification Loop', () => {
    const csvPath = path.join(process.cwd(), 'tests', 'fixtures', 'omop_hardening_test.csv');

    test.beforeAll(async () => {
        // Create fixture directory if not exists
        if (!fs.existsSync(path.dirname(csvPath))) {
            fs.mkdirSync(path.dirname(csvPath), { recursive: true });
        }
        
        // Create a synthetic CSV with varied clinical codes
        const csvContent = 
`patient_id,visit_date_utc,clinical_code,display_name,result_value,system_unit
P101,2024-03-12 10:00:00,I48.91,Unspecified atrial fibrillation,0,
P101,2024-03-12 10:15:00,E11.9,Type 2 diabetes mellitus without complications,0,
P102,2024-03-12 11:00:00,2339-0,Glucose [Mass/volume] in Blood,125,mg/dL
P102,2024-03-12 11:00:00,88304,Level III - Surgical pathology,1,unit
P103,2024-03-12 09:00:00,457.1,Lymphedema,0,`;

        fs.writeFileSync(csvPath, csvContent);
    });

    test('Full ETL Pipeline with Schema Mapping and Concept Grounding', async ({ page }) => {
        test.setTimeout(120000);
        
        await page.goto('/omop-conversion');

        // Setup session
        await page.evaluate(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'operations_lead');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        await page.reload({ waitUntil: 'load' });
        await page.waitForTimeout(2000);

        // 1. Upload the CSV
        console.log("[TEST] Navigating to Upload mode...");
        await page.getByText(/Upload Data/i).click();
        
        console.log("[TEST] Triggering file upload...");
        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByText(/Drop clinical datasets here/i).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles(csvPath);

        // Wait for upload and preview
        await expect(page.getByText(/Total Records/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/I48.91/i)).toBeVisible();

        // 2. Automap - verify schema mapping regex
        console.log("[TEST] Running Automap...");
        await page.getByRole('button', { name: /Run Automap/i }).click();

        // Verify that mapping cards appear
        await expect(page.getByText(/AI Recommended Alignment/i).first()).toBeVisible({ timeout: 20000 });
        
        // 3. Verify mappings for specific codes
        console.log("[TEST] Verifying Grounding rationale...");
        await page.waitForTimeout(3000);
        await expect(page.locator('button:has-text("Approve Selection"), button:has-text("Confirm Mapping"), button:has-text("Confirm Recommendation")').first()).toBeVisible({ timeout: 20000 });
        
        // Approve/Confirm all to commit
        let approveBtn = page.locator('button:has-text("Approve Selection"), button:has-text("Confirm Mapping"), button:has-text("Confirm Recommendation")').first();
        let safety = 0;
        while (await approveBtn.isVisible() && safety < 20) {
            await approveBtn.click();
            await page.waitForTimeout(1000);
            approveBtn = page.locator('button:has-text("Approve Selection"), button:has-text("Confirm Mapping")').first();
            safety++;
        }

        // 4. Transform - Verify Full Schema Provisioning
        console.log("[TEST] Moving to Transformation...");
        await page.waitForTimeout(1000);
        await page.locator('button:has-text("Next")').first().click();

        await page.waitForSelector('h2:has-text("OMOP Transformation Pipeline")', { state: 'visible', timeout: 20000 });
        
        console.log("[TEST] Generating ETL Logic...");
        await page.getByRole('button', { name: /Start Logic Generation/i }).click();

        // Should now show both Condition and Measurement tables
        await expect(page.getByText(/Condition/i).first()).toBeVisible({ timeout: 30000 });
        await expect(page.getByText(/Measurement/i).first()).toBeVisible({ timeout: 30000 });

        console.log("[TEST] Executing ETL...");
        await page.getByRole('button', { name: /Commit to Gold Lakehouse/i }).click();

        await expect(page.getByText(/Persistence Sequence Successful/i)).toBeVisible({ timeout: 20000 });
        
        // 5. Final Verification in QA view
        console.log("[TEST] Moving to Review...");
        await page.getByRole('button', { name: /Proceed to QA Review/i }).scrollIntoViewIfNeeded();
        await page.getByRole('button', { name: /Proceed to QA Review/i }).click();

        await expect(page.getByRole('heading', { name: /QA Review/i })).toBeVisible();
        
        // Refresh to pull from omop tables
        await page.getByRole('button', { name: /Refresh Sample Set/i }).click();

        // Check for specific records in the QA list
        // AFib (Condition)
        await expect(page.getByText(/Atrial fibrillation/i).first()).toBeVisible({ timeout: 20000 });
        // Glucose (Measurement)
        await expect(page.getByText(/Glucose/i).first()).toBeVisible({ timeout: 20000 });
        
        console.log("[TEST] Hardening Test PASSED!");
    });
});
