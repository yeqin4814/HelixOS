import { test, expect } from '@playwright/test';

/**
 * Agentic Marketplace E2E Tests
 *
 * Verifies the AI-powered Agentic Marketplace flow:
 * 1. Intent Canvas — user declares intent
 * 2. Brokerage Floor — AI-matched data products
 * 3. Agent Monitoring Bar — agent statuses
 * 4. Preview and Negotiation overlays
 */
test.describe('Agentic Marketplace', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/agentic-marketplace');
        await page.waitForLoadState('networkidle');
    });

    test('should display Intent Canvas on load', async ({ page }) => {
        // Intent Canvas is the initial view before declaring intent
        // Look for the intent input area
        await expect(page.locator('textarea, input[type="text"]').first()).toBeVisible({ timeout: 15000 });
    });

    test('should transition to Brokerage Floor after declaring intent', async ({ page }) => {
        test.setTimeout(60000);

        // Find the intent textarea within main content (not the header search)
        const intentInput = page.locator('main textarea');
        await expect(intentInput).toBeVisible({ timeout: 15000 });
        await intentInput.fill('I need oncology patient segmentation data for a market access study');

        // The Send button is the small round button next to the textarea
        // Scope to the form container that contains the textarea
        const formContainer = page.locator('main div:has(textarea)');
        const submitBtn = formContainer.locator('button').first();
        await expect(submitBtn).toBeEnabled({ timeout: 5000 });
        await submitBtn.click();

        // Verify Brokerage Floor appears
        await expect(page.getByText('Brokerage Floor')).toBeVisible({ timeout: 20000 });
        await expect(page.getByText('Active Ops')).toBeVisible();

        // Verify AI-matched asset cards
        await expect(page.getByText('Oncology EHR Gold v3')).toBeVisible();
        await expect(page.getByText('Claims Analysis - Global')).toBeVisible();
        await expect(page.getByText('Clinical Trial Recruitment Master')).toBeVisible();

        // Verify agent monitoring bar (bottom section of Brokerage Floor)
        await expect(page.getByText('Shopper', { exact: true })).toBeVisible({ timeout: 10000 });
        await expect(page.getByText('Analyst', { exact: true })).toBeVisible();
        await expect(page.getByText('Broker', { exact: true })).toBeVisible();
        await expect(page.getByText('Guardian', { exact: true }).last()).toBeVisible();
    });

    test('should have refine intent button on Brokerage Floor', async ({ page }) => {
        test.setTimeout(60000);

        const intentInput = page.locator('main textarea');
        await expect(intentInput).toBeVisible({ timeout: 15000 });
        await intentInput.fill('Market access analysis for EU5');

        const formContainer = page.locator('main div:has(textarea)');
        const submitBtn = formContainer.locator('button').first();
        await expect(submitBtn).toBeEnabled({ timeout: 5000 });
        await submitBtn.click();

        await expect(page.getByText('Brokerage Floor')).toBeVisible({ timeout: 20000 });

        // Verify Refine Intent button
        await expect(page.getByRole('button', { name: /Refine Intent/i })).toBeVisible();
    });
});
