
import { test, expect } from '@playwright/test';

test.describe('Operations Lead - AI Observatory (Opik Integrated)', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');

        // Open the role switcher
        await page.getByTestId('role-switcher-trigger').click();

        // Select Operations Lead
        await page.getByTestId('role-option-operations').click({ force: true });

        // Wait for role state to persist across context
        await page.waitForTimeout(1000);
    });

    test('can access and view AI observatory features', async ({ page }) => {
        // Navigate explicitly
        await page.goto('/ai-observatory');
        await page.waitForURL('/ai-observatory', { timeout: 10000 });

        // Verify page header
        await expect(page.getByRole('heading', { name: 'AI Observatory' })).toBeVisible();
        await expect(page.getByText('Opik Integrated')).toBeVisible();

        // Verify tabs
        await expect(page.getByRole('button', { name: 'Traces & Spans' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Evaluation Engine' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Prompt Optimization' })).toBeVisible();

        // Check Trace List content
        await expect(page.getByText('Agentic_Marketplace_Intent_Synthesis')).toBeVisible();
        await expect(page.getByText('TR-8921')).toBeVisible();

        // Switch to Evaluation Engine
        await page.getByRole('button', { name: 'Evaluation Engine' }).click();
        await expect(page.getByText('LLM-as-a-Judge Matrix')).toBeVisible();
        await expect(page.getByText('Faithfulness').first()).toBeVisible();
        await expect(page.getByText('Hallucination Rate').first()).toBeVisible();

        // Switch to Prompt Optimization
        await page.getByRole('button', { name: 'Prompt Optimization' }).click();
        await expect(page.getByText('Variant A')).toBeVisible();
        await expect(page.getByText('Variant B')).toBeVisible();
        await expect(page.getByText('Side-by-Side')).toBeVisible();
    });
});
