
import { test, expect } from '@playwright/test';

test.describe('Operations Lead — Data Lineage', () => {
    test.describe.configure({ mode: 'serial' });
    test.setTimeout(120000);

    test.beforeEach(async ({ page }) => {
        // Go directly to lineage and wait for it to load
        await page.goto('/lineage', { waitUntil: 'networkidle', timeout: 60000 }).catch(() =>
            page.goto('/lineage', { waitUntil: 'load', timeout: 30000 })
        );

        await expect(page.getByText('Lineage Engine')).toBeVisible({ timeout: 30000 });
        // Brief pause to allow React Flow and state to settle
        await page.waitForTimeout(2000);
    });

    test('should display Lineage Engine with Lifecycle Inventory', async ({ page }) => {
        await expect(page.getByText('Lifecycle Inventory')).toBeVisible();
        await expect(page.getByText('Raw Ingestion')).toBeVisible();
        // Global graph node
        await expect(page.getByText('Patient_EMR_Source')).toBeVisible();
    });

    test('should update graph content when selecting different lifecycle assets', async ({ page }) => {
        // Initially should be Global View
        await expect(page.getByTestId('focused-id-display')).toHaveText('Global View');

        // 1. Select Patient App Events (s2)
        await page.evaluate(() => {
            const item = document.querySelector('[data-testid="source-item-s2"]') as HTMLElement;
            if (item) item.click();
        });

        await expect(page.getByTestId('focused-id-display')).toHaveText('s2', { timeout: 15000 });
        await expect(page.getByTestId('graph-indicator')).toHaveText(/Graph: s2/, { timeout: 30000 });

        // Clear focus
        await page.evaluate(() => {
            const btn = document.querySelector('[data-testid="clear-focus-btn"]') as HTMLButtonElement;
            if (btn) btn.click();
        });

        await expect(page.getByTestId('focused-id-display')).toHaveText('Global View', { timeout: 15000 });
        await expect(page.getByTestId('graph-indicator')).toHaveText(/Graph: global/, { timeout: 20000 });
        await page.waitForTimeout(1000);

        // 2. Select SAP Commercial Raw (s1)
        await page.evaluate(() => {
            const item = document.querySelector('[data-testid="source-item-s1"]') as HTMLElement;
            if (item) item.click();
        });

        await expect(page.getByTestId('focused-id-display')).toHaveText('s1', { timeout: 15000 });
        await expect(page.getByTestId('graph-indicator')).toHaveText(/Graph: s1/, { timeout: 30000 });

        // Clear focus
        await page.evaluate(() => {
            const btn = document.querySelector('[data-testid="clear-focus-btn"]') as HTMLButtonElement;
            if (btn) btn.click();
        });
        await expect(page.getByTestId('focused-id-display')).toHaveText('Global View', { timeout: 15000 });
        await page.waitForTimeout(1000);

        // 3. Select Data Product (s10)
        await page.evaluate(() => {
            const item = document.querySelector('[data-testid="source-item-s10"]') as HTMLElement;
            if (item) item.click();
        });

        await expect(page.getByTestId('focused-id-display')).toHaveText('s10', { timeout: 15000 });
        await expect(page.getByTestId('graph-indicator')).toHaveText(/Graph: s10/, { timeout: 30000 });
    });

    test('should open node detail modal only on double-click', async ({ page }) => {
        // 1. Select from inventory
        await page.evaluate(() => {
            const item = document.querySelector('[data-testid="source-item-s1"]') as HTMLElement;
            if (item) item.click();
        });

        // Graph should update
        await expect(page.getByTestId('focused-id-display')).toHaveText('s1');

        // Modal should NOT be visible (check for a unique modal text like "Operational Insight")
        await expect(page.getByText('Operational Insight')).not.toBeVisible();

        // 2. Double click the node in the graph
        const node = page.getByTestId('rf__node-s1');
        await node.dblclick({ force: true });

        // Modal should now be visible
        await expect(page.getByText('Operational Insight')).toBeVisible();
        await expect(page.getByText('Finance IT')).toBeVisible(); // Metadata from s1

        // Close modal
        await page.getByRole('button', { name: /close/i }).click();
        await expect(page.getByText('Operational Insight')).not.toBeVisible();
    });
    test('should switch modes and show correct context panels', async ({ page }) => {
        // Switch to Root Cause mode
        await page.getByRole('button', { name: /Root Cause/ }).first().click();
        await expect(page.getByText('Current Mode: RCA')).toBeVisible();
        await expect(page.getByText('RCA Analysis')).toBeVisible();

        // Switch to Predictive mode
        await page.getByRole('button', { name: /Predictive/ }).first().click();
        await expect(page.getByText('Current Mode: PREDICTIVE')).toBeVisible();
        await expect(page.getByText('Impact Simulation')).toBeVisible();

        // Switch to Verification mode
        await page.getByRole('button', { name: /Verification/ }).first().click();
        await expect(page.getByText('Current Mode: VERIFY')).toBeVisible();
        await expect(page.getByText('Human Verification')).toBeVisible();
    });
});
