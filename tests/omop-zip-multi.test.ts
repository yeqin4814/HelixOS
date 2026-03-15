import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import JSZip from 'jszip';

test.describe('OMOP Multi-Table ZIP Hardening', () => {
    const zipPath = path.join(process.cwd(), 'tests', 'fixtures', 'omop_multi_test.zip');

    test.beforeAll(async () => {
        // Create fixture directory if not exists
        if (!fs.existsSync(path.dirname(zipPath))) {
            fs.mkdirSync(path.dirname(zipPath), { recursive: true });
        }
        
        const zip = new JSZip();
        
        const patientsCsv = `patient_id,gender,birth_date,race,ethnicity
P101,Female,1980-05-20,White,Non-Hispanic
P102,Male,1975-10-10,Black,Non-Hispanic`;

        const conditionsCsv = `patient_id,date,code,name,visit_id
P101,2024-03-12,I48.91,Atrial fibrillation,V001
P102,2024-03-12,2339-0,Glucose in Blood,V002`;

        zip.file('patients.csv', patientsCsv);
        zip.file('conditions.csv', conditionsCsv);
        
        const content = await zip.generateAsync({ type: 'nodebuffer' });
        fs.writeFileSync(zipPath, content);
    });

    test('Full ETL Pipeline with Multi-Table ZIP', async ({ page }) => {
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

        // 1. Upload the ZIP
        console.log("[TEST] Navigating to Upload mode...");
        await page.getByText(/Upload Data/i).click();
        
        console.log("[TEST] Triggering ZIP upload...");
        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.getByText(/Drop clinical datasets here/i).click();
        const fileChooser = await fileChooserPromise;
        await fileChooser.setFiles(zipPath);

        // Expect to see at least one table's data
        await expect(page.getByText(/Total Records/i)).toBeVisible({ timeout: 15000 });
        
        console.log("[TEST] Verifying discovered tables UI...");
        // Check for selection buttons
        await expect(page.getByRole('button', { name: 'upld_patients', exact: true })).toBeVisible({ timeout: 5000 });
        await expect(page.getByRole('button', { name: 'upld_conditions', exact: true })).toBeVisible({ timeout: 5000 });

        // Switch to patients and verify
        console.log("[TEST] Switching to upld_patients...");
        await page.getByRole('button', { name: 'upld_patients', exact: true }).click();
        await page.waitForTimeout(2000); // Give it a moment to render
        
        try {
            await expect(page.getByText(/Female/i).first()).toBeVisible({ timeout: 10000 });
        } catch (e) {
            await page.screenshot({ path: 'test-results/debug_multi_zip_fail_v3.png' });
            throw e;
        }

        // Switch to conditions and verify
        console.log("[TEST] Switching to upld_conditions...");
        await page.getByRole('button', { name: 'upld_conditions', exact: true }).click();
        await page.waitForTimeout(2000);
        await expect(page.getByText(/I48.91/i).first()).toBeVisible({ timeout: 10000 });

        console.log("[TEST] Proceeding with mapping on upld_patients...");
        await page.getByRole('button', { name: 'upld_patients', exact: true }).click();
        
        // 2. Run Automap on patients
        await page.getByRole('button', { name: /Run Automap/i }).click();
        
        // Wait for mapping to complete
        await expect(page.getByText(/Synchronized/i).first()).toBeVisible({ timeout: 30000 });
        console.log("[TEST] Mapping complete for patients.");
    });
});
