import { test, expect } from '@playwright/test';

/**
 * Evidence Center E2E Tests
 */
test.describe('Evidence Center', () => {
    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 1080 });

        // Initial visit to set domain
        await page.goto('/evidence-center');

        // Set persistence keys
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('helix_evidence_mode', 'hcp');
        });

        // Navigate again to trigger mode-specific render
        await page.goto('/evidence-center');
        await page.waitForLoadState('networkidle');
    });

    test('should display Research Hub with Study Canvas', async ({ page }) => {
        await expect(page.getByText('Active Strategic Objective')).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('tab-canvas')).toBeVisible({ timeout: 20000 });
        await expect(page.getByText('Population', { exact: false })).toBeVisible({ timeout: 20000 });
    });

    test('should display AI Research Co-Pilot sidebar', async ({ page }) => {
        // Ensure sidebar is present
        await expect(page.getByText(/Helix Co-Pilot/i)).toBeVisible({ timeout: 20000 });
        // Check for greeting message
        await expect(page.getByTestId('ai-message').first()).toContainText(/Medical Evidence Mode/i, { timeout: 20000 });
    });

    test('should switch to Data Sandbox tab', async ({ page }) => {
        await page.getByTestId('tab-sandbox').click();
        await expect(page.getByTestId('analytics-title')).toBeVisible({ timeout: 20000 });
    });

    test('should switch to Protocol Library tab', async ({ page }) => {
        await page.getByTestId('tab-templates').click();
        await expect(page.getByTestId('library-title')).toBeVisible({ timeout: 20000 });
    });

    test('should switch to Evidence Gap Hub and display identified gaps', async ({ page }) => {
        await page.getByTestId('tab-gaps').click();
        await expect(page.getByText('Evidence Gap Hub', { exact: false })).toBeVisible({ timeout: 20000 });
        await expect(page.getByText('Missing PD-L1 Status')).toBeVisible({ timeout: 20000 });
        await expect(page.getByRole('button', { name: /Invoke Remediation Loop/i })).toBeVisible();
    });

    test('should switch to Causal Inference Engine and display HR plot', async ({ page }) => {
        await page.getByTestId('tab-causal').click();
        await expect(page.getByText('Causal Inference Engine', { exact: false })).toBeVisible({ timeout: 20000 });
        await expect(page.getByText('Hazard Ratio (OS)')).toBeVisible({ timeout: 20000 });
        await expect(page.getByText('Balance Matrix (SMD)')).toBeVisible({ timeout: 20000 });
        // Check for specific stats
        await expect(page.getByText('0.72', { exact: true })).toBeVisible();
    });

    test('should show live data link in sidebar', async ({ page }) => {
        await expect(page.getByText('35,502')).toBeVisible({ timeout: 20000 });
    });

    test('should launch Population workflow and persist objective draft', async ({ page }) => {
        await page.getByTestId('pico-population-card').click();
        await expect(page.getByTestId('population-workflow-title')).toBeVisible({ timeout: 20000 });

        await page.getByTestId('population-template-population-discovery').click();
        await page.getByTestId('population-workflow-next').click();

        const objective = 'Define high-risk T2D population for prospective outcomes evidence planning.';
        await page.getByTestId('population-objective-input').fill(objective);

        await page.getByRole('button', { name: 'Save and close' }).click();
        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });

        await page.getByRole('link', { name: 'Workbench' }).click();
        await page.getByTestId('pico-population-card').click();
        await page.getByTestId('population-template-population-discovery').click();
        await page.getByTestId('population-workflow-next').click();
        await expect(page.getByTestId('population-objective-input')).toHaveValue(objective, { timeout: 20000 });
    });

    test('should launch Intervention workflow and persist objective draft', async ({ page }) => {
        await page.getByTestId('pico-intervention-card').click();
        await expect(page.getByTestId('intervention-workflow-title')).toBeVisible({ timeout: 20000 });

        await page.getByTestId('intervention-template-intervention-regimen').click();
        await page.getByTestId('intervention-workflow-next').click();

        const objective = 'Define GLP-1 regimen exposure episodes for adherence-adjusted comparative analysis.';
        await page.getByTestId('intervention-objective-input').fill(objective);
        await page.getByRole('button', { name: 'Save and close' }).click();

        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByRole('link', { name: 'Workbench' }).click();
        await page.getByTestId('pico-intervention-card').click();
        await page.getByTestId('intervention-template-intervention-regimen').click();
        await page.getByTestId('intervention-workflow-next').click();
        await expect(page.getByTestId('intervention-objective-input')).toHaveValue(objective, { timeout: 20000 });
    });

    test('should launch Comparator workflow and persist objective draft', async ({ page }) => {
        await page.getByTestId('pico-comparator-card').click();
        await expect(page.getByTestId('comparator-workflow-title')).toBeVisible({ timeout: 20000 });

        await page.getByTestId('comparator-template-comparator-active').click();
        await page.getByTestId('comparator-workflow-next').click();

        const objective = 'Select active comparator cohorts aligned to baseline disease severity and care pathway.';
        await page.getByTestId('comparator-objective-input').fill(objective);
        await page.getByRole('button', { name: 'Save and close' }).click();

        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByRole('link', { name: 'Workbench' }).click();
        await page.getByTestId('pico-comparator-card').click();
        await page.getByTestId('comparator-template-comparator-active').click();
        await page.getByTestId('comparator-workflow-next').click();
        await expect(page.getByTestId('comparator-objective-input')).toHaveValue(objective, { timeout: 20000 });
    });

    test('should launch Outcome workflow and persist objective draft', async ({ page }) => {
        await page.getByTestId('pico-outcome-card').click();
        await expect(page.getByTestId('outcome-workflow-title')).toBeVisible({ timeout: 20000 });

        await page.getByTestId('outcome-template-outcome-hierarchy').click();
        await page.getByTestId('outcome-workflow-next').click();

        const objective = 'Define primary and secondary outcomes with explicit hierarchy and follow-up windows.';
        await page.getByTestId('outcome-objective-input').fill(objective);
        await page.getByRole('button', { name: 'Save and close' }).click();

        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByRole('link', { name: 'Workbench' }).click();
        await page.getByTestId('pico-outcome-card').click();
        await page.getByTestId('outcome-template-outcome-hierarchy').click();
        await page.getByTestId('outcome-workflow-next').click();
        await expect(page.getByTestId('outcome-objective-input')).toHaveValue(objective, { timeout: 20000 });
    });

    test('should run agentic loop and apply objective recommendation', async ({ page }) => {
        await page.getByTestId('pico-population-card').click();
        await page.getByTestId('population-template-population-discovery').click();
        await page.getByTestId('population-workflow-next').click();

        await page.getByTestId('population-agentic-run').click();
        await expect(page.getByTestId('population-agentic-suggestion-0')).toBeVisible({ timeout: 20000 });

        await page.getByTestId('population-agentic-apply-0').click();
        await expect(page.getByTestId('population-objective-input')).not.toHaveValue('', { timeout: 20000 });
    });

    test('should save workflow draft and show it in Studies tab', async ({ page }) => {
        const objective = `Workflow study draft objective ${Date.now()}`;

        await page.getByTestId('pico-population-card').click();
        await page.getByTestId('population-template-population-discovery').click();
        await page.getByTestId('population-workflow-next').click();
        await page.getByTestId('population-objective-input').fill(objective);
        await page.getByRole('button', { name: 'Save and close' }).click();

        await page.getByRole('link', { name: 'Studies' }).click();
        await expect(page.getByRole('heading', { name: 'Studies' })).toBeVisible({ timeout: 20000 });

        await page.getByPlaceholder('Search studies…').fill(objective);
        const savedTitle = page.locator('[data-testid^="study-title-WF-POPULATION"]').filter({ hasText: objective }).first();
        await expect(savedTitle).toBeVisible({ timeout: 20000 });

        const savedRow = page.locator('[data-testid^="study-row-WF-POPULATION"]').filter({ has: savedTitle }).first();
        await expect(savedRow.locator('[data-testid^="study-type-WF-POPULATION"]')).toContainText('Medical', { timeout: 20000 });
        await expect(savedRow).toHaveClass(/ring-indigo-200/, { timeout: 20000 });
    });

    test('should save intervention comparator and outcome drafts and show them in Studies tab', async ({ page }) => {
        const interventionObjective = `Intervention workflow objective ${Date.now()}`;
        const comparatorObjective = `Comparator workflow objective ${Date.now()}`;
        const outcomeObjective = `Outcome workflow objective ${Date.now()}`;

        await page.getByTestId('pico-intervention-card').click();
        await page.getByTestId('intervention-template-intervention-regimen').click();
        await page.getByTestId('intervention-workflow-next').click();
        await page.getByTestId('intervention-objective-input').fill(interventionObjective);
        await page.getByRole('button', { name: 'Save and close' }).click();
        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByRole('link', { name: 'Workbench' }).click();

        await page.getByTestId('pico-comparator-card').click();
        await page.getByTestId('comparator-template-comparator-active').click();
        await page.getByTestId('comparator-workflow-next').click();
        await page.getByTestId('comparator-objective-input').fill(comparatorObjective);
        await page.getByRole('button', { name: 'Save and close' }).click();
        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByRole('link', { name: 'Workbench' }).click();

        await page.getByTestId('pico-outcome-card').click();
        await page.getByTestId('outcome-template-outcome-hierarchy').click();
        await page.getByTestId('outcome-workflow-next').click();
        await page.getByTestId('outcome-objective-input').fill(outcomeObjective);
        await page.getByRole('button', { name: 'Save and close' }).click();

        await page.getByRole('link', { name: 'Studies' }).click();
        await expect(page.getByRole('heading', { name: 'Studies' })).toBeVisible({ timeout: 20000 });

        await page.getByPlaceholder('Search studies…').fill(interventionObjective);
        const interventionTitle = page.locator('[data-testid^="study-title-WF-INTERVENTION"]').filter({ hasText: interventionObjective }).first();
        await expect(interventionTitle).toBeVisible({ timeout: 20000 });
        const interventionRow = page.locator('[data-testid^="study-row-WF-INTERVENTION"]').filter({ has: interventionTitle }).first();
        await expect(interventionRow.locator('[data-testid^="study-type-WF-INTERVENTION"]')).toContainText('Medical', { timeout: 20000 });

        await page.getByPlaceholder('Search studies…').fill(comparatorObjective);
        const comparatorTitle = page.locator('[data-testid^="study-title-WF-COMPARATOR"]').filter({ hasText: comparatorObjective }).first();
        await expect(comparatorTitle).toBeVisible({ timeout: 20000 });
        const comparatorRow = page.locator('[data-testid^="study-row-WF-COMPARATOR"]').filter({ has: comparatorTitle }).first();
        await expect(comparatorRow.locator('[data-testid^="study-type-WF-COMPARATOR"]')).toContainText('Medical', { timeout: 20000 });

        await page.getByPlaceholder('Search studies…').fill(outcomeObjective);
        const outcomeTitle = page.locator('[data-testid^="study-title-WF-OUTCOME"]').filter({ hasText: outcomeObjective }).first();
        await expect(outcomeTitle).toBeVisible({ timeout: 20000 });
        const outcomeRow = page.locator('[data-testid^="study-row-WF-OUTCOME"]').filter({ has: outcomeTitle }).first();
        await expect(outcomeRow.locator('[data-testid^="study-type-WF-OUTCOME"]')).toContainText('Medical', { timeout: 20000 });
    });

    test('should open saved workflow study in New Study flow with prefilled data', async ({ page }) => {
        const objective = `Resume workflow objective ${Date.now()}`;

        await page.getByTestId('pico-population-card').click();
        await page.getByTestId('population-template-population-discovery').click();
        await page.getByTestId('population-workflow-next').click();
        await page.getByTestId('population-objective-input').fill(objective);
        await page.getByRole('button', { name: 'Save and close' }).click();

        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByPlaceholder('Search studies…').fill(objective);

        const savedRow = page.locator('[data-testid^="study-row-WF-POPULATION"]').filter({ hasText: objective }).first();
        await savedRow.click();

        await expect(page).toHaveURL(/\/evidence-center\/studies\/new\?studyId=.*source=workflow/, { timeout: 20000 });
        await expect(page.getByTestId('loaded-study-banner')).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('new-study-pico-population')).toHaveClass(/bg-indigo-100/, { timeout: 20000 });
        await expect(page.getByPlaceholder('e.g., GLP-1 vs SGLT2i Cardiovascular Risk Study')).toHaveValue(objective, { timeout: 20000 });
    });

    test('keyboard-only flow should complete modal to save and resume', async ({ page }) => {
        const objective = `Keyboard workflow objective ${Date.now()}`;

        await page.getByTestId('switch-focus-button').focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('button', { name: /HCP Focus/i })).toBeVisible({ timeout: 20000 });

        await page.getByRole('button', { name: /HCP Focus/i }).focus();
        await page.keyboard.press('Enter');

        await page.getByTestId('pico-population-card').focus();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('population-workflow-title')).toBeVisible({ timeout: 20000 });

        await page.getByTestId('population-template-population-discovery').focus();
        await page.keyboard.press('Enter');
        await page.getByTestId('population-workflow-next').focus();
        await page.keyboard.press('Enter');

        await page.getByTestId('population-objective-input').focus();
        await page.keyboard.type(objective);
        await page.getByRole('button', { name: 'Save and close' }).focus();
        await page.keyboard.press('Enter');

        await expect(page).toHaveURL(/\/evidence-center\/studies\?highlight=/, { timeout: 20000 });
        await page.getByPlaceholder('Search studies…').focus();
        await page.keyboard.type(objective);

        const savedTitleButton = page.locator('[data-testid^="study-title-WF-POPULATION"]').filter({ hasText: objective }).first();
        await expect(savedTitleButton).toBeVisible({ timeout: 20000 });
        await savedTitleButton.focus();
        await page.keyboard.press('Enter');

        await expect(page).toHaveURL(/\/evidence-center\/studies\/new\?studyId=.*source=workflow/, { timeout: 20000 });
        await expect(page.getByTestId('loaded-study-banner')).toBeVisible({ timeout: 20000 });
    });

    test('studies semantic table controls should be keyboard operable', async ({ page }) => {
        await page.getByRole('link', { name: 'Studies' }).click();
        await expect(page.getByRole('heading', { name: 'Studies' })).toBeVisible({ timeout: 20000 });

        const titleColumnHeader = page.getByRole('columnheader', { name: /Title/i }).first();
        const updatedColumnHeader = page.getByRole('columnheader', { name: /Updated/i }).first();
        await expect(titleColumnHeader).toHaveAttribute('aria-sort', 'none');
        await expect(updatedColumnHeader).toHaveAttribute('aria-sort', 'descending');

        const titleSortButton = page.getByRole('button', { name: /Title/i }).first();
        await titleSortButton.focus();
        await page.keyboard.press('Enter');
        await expect(titleColumnHeader).toHaveAttribute('aria-sort', 'ascending');
        await expect(updatedColumnHeader).toHaveAttribute('aria-sort', 'none');
        await page.keyboard.press('Enter');
        await expect(titleColumnHeader).toHaveAttribute('aria-sort', 'descending');

        const updatedSortButton = page.getByRole('button', { name: /Updated/i }).first();
        await updatedSortButton.focus();
        await page.keyboard.press('Enter');
        await expect(titleColumnHeader).toHaveAttribute('aria-sort', 'none');
        await expect(updatedColumnHeader).toHaveAttribute('aria-sort', 'descending');

        await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible({ timeout: 20000 });
        await expect(page.locator('table thead')).toBeVisible({ timeout: 20000 });
        await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 20000 });
    });
});
