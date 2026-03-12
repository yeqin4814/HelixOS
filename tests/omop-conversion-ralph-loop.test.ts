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
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        await page.reload();
        // await page.waitForLoadState('networkidle');

        // Enable console logging
        page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));

        await page.waitForTimeout(1000);

        // 2. Navigate to OMOP Conversion from Sidebar
        // Note: The sidebar label is "OMOP Conversion"
        const navLink = page.getByRole('link', { name: /OMOP Conversion/i });
        await expect(navLink).toBeVisible();
        await navLink.click();

        // 3. Verify Module Shell/Header loaded
        await expect(page.getByRole('heading', { name: /Agentic OMOP Conversion/i })).toBeVisible();

        // 4. Verify structural UI elements (Tabs)
        const mapTab = page.locator('button').filter({ hasText: /^Map$/i });
        const convertTab = page.locator('button').filter({ hasText: /^Convert$/i });
        const verifyTab = page.locator('button').filter({ hasText: /^Verify$/i });
        
        await expect(mapTab).toBeVisible({ timeout: 10000 });
        await expect(convertTab).toBeVisible();
        await expect(verifyTab).toBeVisible();
        
        await expect(page.getByRole('button', { name: /Upload Sources/i })).toBeVisible();
        await expect(page.getByText(/Total Records/i)).toBeVisible();
        await expect(page.getByText(/Raw Samples/i)).toBeVisible();
        await expect(page.getByRole('button', { name: /Run Cartographer/i })).toBeEnabled();

        // 6. Execute "Cartographer" Batch Mapping Functionality
        const runBtn = page.getByRole('button', { name: /Run Cartographer/i });
        await runBtn.click();

        // Should trigger mapping, updating right panel UI
        await page.waitForTimeout(3000);

        // 7. Verify Right Panel Semantic Output
        await expect(page.getByText(/Automated Suggestion/i).first()).toBeVisible({ timeout: 10000 });

        // 8. Commit Rationale via HitL mapping approval
        const approveBtn = page.getByRole('button', { name: /Approve Selection/i }).first();
        if (await approveBtn.isVisible()) {
            await approveBtn.click();
        }

        // 9. Navigate to Gold Transformations using the NEXT button
        console.log("[TEST] Navigating to Transformations via Next button...");
        const nextBtn = page.getByRole('button', { name: 'Next', exact: true });
        await nextBtn.scrollIntoViewIfNeeded();
        await nextBtn.click();

        await expect(page.getByRole('heading', { name: /OMOP Transformation Pipeline/i })).toBeVisible();
        await page.screenshot({ path: 'tests/transformation_debug.png' });
        
        const generateBtn = page.getByRole('button', { name: /Start Logic Generation/i });
        await generateBtn.scrollIntoViewIfNeeded();
        await expect(generateBtn).toBeVisible();
        await generateBtn.click();

        // 10. Wait for payload generation
        console.log("[TEST] Waiting for payload generation...");
        // Match the mock data titles: 'Condition Table'
        await expect(page.getByText(/Condition Table/i)).toBeVisible({ timeout: 15000 });

        // 11. Execute Pipelines
        const executeBtn = page.getByRole('button', { name: /Execute Pipelines/i });
        if (await executeBtn.isVisible()) {
            await executeBtn.click();
        }
        await page.waitForTimeout(2000);

        // 12. Navigate to Review & QA via NEXT button
        console.log("[TEST] Navigating to Review & QA via Next button...");
        await nextBtn.click();

        await expect(page.getByRole('heading', { name: /QA Governance Review/i })).toBeVisible();
        const refreshBtn = page.getByRole('button', { name: /Refresh Sample Set/i });
        await refreshBtn.click();

        // 13. Verify QA Samples
        console.log("[TEST] Verifying QA samples...");
        await expect(page.getByText(/Encounter ID/i).first()).toBeVisible({ timeout: 15000 });

        // 14. Finalize session via NEXT button
        const finalizeBtn = page.getByRole('button', { name: /Commit to Production/i });
        if (await finalizeBtn.isVisible()) {
            await finalizeBtn.click();
        }

        console.log("[TEST] Ralph Loop Completed Successfully!");
    });
});
