import { test, expect } from '@playwright/test';

/**
 * Protocol Backend Integration Test
 * 
 * Verifies the integration between the Protocol Store (frontend) and the Persistent SQL API (backend).
 * 1. Initial Protocol Discovery (Sync)
 * 2. Persistent Save Reconciliation
 * 3. Immutable Version Snapshotting
 */
test.describe('Protocol Engine Backend Integration', () => {

    test.beforeEach(async ({ page }) => {
        // Unlock session and bypass auth
        await page.goto('/protocol-engine/canvas');
        await page.evaluate(() => {
            sessionStorage.setItem('helix_demo_role', 'admin');
            sessionStorage.setItem('helix_session_unlocked', 'true');
        });
    });

    test('Draft Creation -> API Persistence -> Versioning', async ({ page }) => {
        // 1. Intercept Protocol Collection Fetch
        const fetchPromise = page.waitForResponse(resp => 
            resp.url().includes('/api/protocols') && resp.request().method() === 'GET'
        );
        
        await page.reload();
        await page.waitForLoadState('networkidle');
        
        const protocolsResponse = await fetchPromise;
        expect(protocolsResponse.ok()).toBeTruthy();

        // 2. Create a New Protocol
        await page.getByRole('button', { name: /New Protocol/i }).first().click();
        
        // Find the title input
        const titleInput = page.locator('input[name="protocol-title"]');
        await expect(titleInput).toBeVisible();
        
        const testTitle = `Integration Test Protocol ${Date.now()}`;
        await titleInput.fill(testTitle);
        
        // 3. Trigger Save and Intercept PUT Request
        const savePromise = page.waitForResponse(resp => 
            resp.url().includes('/api/protocols/') && resp.request().method() === 'PUT'
        );

        page.once('dialog', async dialog => {
            await dialog.accept('TDD Integration Save');
        });

        // Click Snapshot Button (this is the save button)
        const saveBtn = page.getByRole('button', { name: /Snapshot/i }).first();
        await saveBtn.click();
        
        const saveResponse = await savePromise;
        expect(saveResponse.ok()).toBeTruthy();

        // 4. Verify Version Creation Request
        const versionPromise = page.waitForResponse(resp => 
            resp.url().includes('/versions') && resp.request().method() === 'POST'
        );
        
        const versionResponse = await versionPromise;
        expect(versionResponse.ok()).toBeTruthy();
    });

    test('History Retrieval -> Rollback Logic', async ({ page }) => {
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Create a protocol to ensure we have history
        await page.getByRole('button', { name: /New Protocol/i }).first().click();
        const titleInput = page.locator('input[name="protocol-title"]');
        await titleInput.fill('Versioned Protocol');
        
        const savePromise = page.waitForResponse(resp => 
            resp.url().includes('/api/protocols/') && resp.request().method() === 'PUT'
        );
        
        page.once('dialog', dialog => dialog.accept('History Test Save'));
        await page.getByRole('button', { name: /Snapshot/i }).first();
        await savePromise;

        // Switch to History Tab
        await page.getByRole('button', { name: /Version History/i }).click();
        
        // Verify Version list fetch
        const historyPromise = page.waitForResponse(resp => 
            resp.url().includes('/versions') && resp.request().method() === 'GET'
        );
        
        // If history fetch is triggered on tab switch
        const historyResponse = await historyPromise;
        expect(historyResponse.ok()).toBeTruthy();
        
        // Check for "Restore" buttons in the history list
        await expect(page.locator('button:has-text("Restore")').first()).toBeVisible();
    });
});
