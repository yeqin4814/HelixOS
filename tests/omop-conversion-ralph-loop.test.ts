import { test, expect } from '@playwright/test';
import * as path from 'path';

test.describe('OMOP Conversion Ralph Loop', () => {
    test('Operations Lead can access and use OMOP Conversion module', async ({ page }) => {
        test.setTimeout(60000);
        // 1. Authenticate and assume Operations Lead Persona
        await page.goto('/omop-conversion');

        // Unlock session and force logic
        await page.evaluate(() => {
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_demo_role', 'operations_lead');
        });

        await page.reload();
        await page.waitForLoadState('networkidle');

        // Enable console logging
        page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));

        await page.waitForTimeout(1000);

        // 2. Navigate to OMOP Conversion from Sidebar
        // Note: The sidebar label is "OMOP Conversion"
        const navLink = page.getByRole('link', { name: /OMOP Conversion/i });
        await expect(navLink).toBeVisible();
        await navLink.click();

        // 3. Verify Module Shell/Header loaded
        await expect(page.getByRole('heading', { name: /Automated OMOP Conversion/i })).toBeVisible();
        await expect(page.getByText('HitL Triage Board & Schema Semantic Alignment')).toBeVisible();

        // 4. Verify structural UI elements
        await expect(page.getByRole('button', { name: /Load & Map/i })).toBeVisible();
        await expect(page.getByRole('button', { name: /Conversion & Commit/i })).toBeVisible();
        await expect(page.getByRole('button', { name: /Review & QA/i })).toBeVisible();
        await expect(page.getByRole('button', { name: /Load Stream/i })).toBeVisible();
        await expect(page.getByText(/Staging Rows/i)).toBeVisible();

        // 5. Test File Upload Flow (Simulate Zip extraction)
        const fileInput = await page.$('input[type="file"]');
        expect(fileInput).not.toBeNull();

        // Setup file to upload
        const filePath = path.resolve('public/sample_clinical_data.zip');
        await fileInput?.setInputFiles(filePath);

        // Wait for the UI processing to finish and stats to update.
        // The staging panel should load elements from the CSV.
        await page.waitForTimeout(3000);

        // The mock data has 10 rows + header = ~10 rows, verify the counter updated from 0
        await expect(page.getByText('10').first()).toBeVisible({ timeout: 10000 });

        // Wait for staging database preview rows to render in the Left Pane
        await expect(page.getByText('ENC-001')).toBeVisible();
        await expect(page.getByRole('button', { name: /Run Cartographer Batch/i })).toBeEnabled();

        // 6. Execute "Cartographer" Batch Mapping Functionality
        const runBtn = page.getByRole('button', { name: /Run Cartographer Batch/i });
        await runBtn.click();

        // Should trigger toast loading and fetch mapping, updating right panel UI
        await page.waitForTimeout(3000);

        // 7. Verify Right Panel Semantic Output and HitL controls
        // Using mock data, we should see an Athena semantic LLM match inside the DOM
        await expect(page.getByText(/Semantically aligns/i).first()).toBeVisible({ timeout: 10000 });

        // 8. Commit Rationale via HitL mapping approval
        // The button might dynamically say "Approve Match" or "Confirm Auto-Map" depending on confidence
        const approveBtn = page.locator('button', { hasText: /(Approve Match|Confirm Auto-Map)/i }).first();
        await expect(approveBtn).toBeVisible();
        await approveBtn.click();

        // Validate mapping was committed
        await page.waitForTimeout(1000);
        await expect(page.getByText(/Lineage Authenticated/i)).toBeVisible();

        // 9. Navigate to Gold Transformations
        const goldTab = page.getByRole('button', { name: /Conversion & Commit/i });
        await goldTab.click();

        await expect(page.getByRole('heading', { name: /Fabric Silver-to-Gold Transforms/i })).toBeVisible();
        const generateBtn = page.getByRole('button', { name: /Generate Synapse Notebooks/i });
        await generateBtn.click();

        await page.waitForTimeout(3000);
        await expect(page.getByText(/healthcare#_msft_omop_drug_exposure_era_sample/i)).toBeVisible();

        console.log('[Ralph] OMOP Conversion flow completed successfully.');
    });
});
