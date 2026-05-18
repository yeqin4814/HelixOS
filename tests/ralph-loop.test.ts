import { test, expect } from '@playwright/test';
import Database from 'better-sqlite3';

/**
 * Ralph Loop Test
 * 
 * Verifies the end-to-end "Agentic Loop":
 * 1. User Intent (Marketplace Request)
 * 2. Agent Processing (AI Evaluation)
 * 3. System Action (Database Persistence)
 * 4. User Feedback (Command Center Visibility)
 */
test.describe('Ralph Loop End-to-End', () => {

    test.beforeEach(() => {
        try {
            console.log("[SETUP] Cleaning up access_requests table (local sqlite)...");
            const db = new Database('helix.db');
            db.exec(`
                CREATE TABLE IF NOT EXISTS access_requests (
                    id TEXT PRIMARY KEY,
                    asset_id TEXT NOT NULL,
                    asset_name TEXT NOT NULL,
                    requester TEXT NOT NULL,
                    status TEXT NOT NULL,
                    justification TEXT,
                    reasoning TEXT NOT NULL,
                    timestamp TEXT NOT NULL,
                    issue_id TEXT,
                    risk_score INTEGER,
                    approved_duration TEXT
                );
                DELETE FROM access_requests;
            `);
            db.close();
        } catch (e) {
            console.warn("[SETUP] Failed to clean up DB:", e);
        }
    });

    test('Access Request -> AI Agent -> Command Center', async ({ page, context }) => {
        test.setTimeout(120000);

        // 0. Force Initial Business User Role & Clear State
        console.log("[TEST] Initializing Business User state...");
        await context.clearCookies();

        // Go to marketplace directly to set the state on that domain
        await page.goto('/marketplace/products');

        await page.evaluate(() => {
            sessionStorage.clear();
            localStorage.setItem('helix_demo_role', 'business_user');
            localStorage.setItem('helix_session_unlocked', 'true');
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        console.log("[TEST] Reloading page to apply Business User persona...");
        await page.reload();
        // await page.waitForLoadState('networkidle'); // REMOVED: Unreliable due to background polls

        // Enable console logging
        page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));

        // 1. Wait for Products Page to load and CARDS TO RENDER
        await page.waitForURL('**/marketplace/products');
        await expect(page.locator('h1').filter({ hasText: /Data Products Library/i })).toBeVisible({ timeout: 15000 });

        console.log("[TEST] Waiting for product cards to appear using test-id...");
        // Use the newly added data-testid to wait for at least one card
        await page.waitForSelector('[data-testid^="product-card-"]', { timeout: 30000 });

        const cardCount = await page.locator('[data-testid^="product-card-"]').count();
        console.log(`[TEST] ${cardCount} product cards detected`);

        // Wait for request actions to be interactable after initial data hydration
        await expect.poll(async () => await page.getByRole('button', { name: 'Request Access' }).count(), {
            timeout: 15000
        }).toBeGreaterThan(0);

        // 2. DYNAMICALLY find the FIRST product card with "Request Access" button
        const requestButtons = page.getByRole('button', { name: 'Request Access' });
        const count = await requestButtons.count();
        console.log(`[TEST] Found ${count} products with Request Access button available`);

        if (count === 0) {
            const allButtons = await page.getByRole('button').allTextContents();
            console.log("[DEBUG] All buttons visible on page:", allButtons);

            const statusBadges = await page.getByTestId('access-status-badge').allTextContents();
            console.log("[DEBUG] Status Badges currently visible:", statusBadges);

            const h3Headers = await page.locator('h3').allTextContents();
            console.log("[DEBUG] All H3 headers (product titles):", h3Headers);

            throw new Error("No 'Request Access' buttons found. Check role switch or data fetch status.");
        }

        const requestBtn = requestButtons.first();
        await expect(requestBtn).toBeVisible({ timeout: 10000 });

        // Get the parent card to extract the title using Playwright filter
        const productCard = page.locator('div[data-testid^="product-card-"]').filter({ has: requestBtn }).first();
        const productTitleRaw = (await productCard.locator('h3').textContent()) || "Unknown Product";
        const productTitle = productTitleRaw.trim();
        console.log(`[TEST] Successfully targeted product: "${productTitle}"`);

        await requestBtn.click();

        // 3. Wizard - step 1: Intent
        await expect(page.getByText('Why do you need access?')).toBeVisible();

        const intentInput = page.locator('textarea');
        await expect(intentInput).toBeVisible();
        await intentInput.fill(`Ralph Loop Verification: Testing End-to-End Flow for ${productTitle}`);

        await page.getByRole('button', { name: 'Submit Request' }).click();

        // 4. Wizard - step 2: Processing
        await expect(page.getByText('Analyzing Request...')).toBeVisible();

        // 5. Wizard - step 3: Result
        console.log("[TEST] Waiting for AI decision and result buttons...");
        const resultBtn = page.locator('button:has-text("Open Asset"), button:has-text("Track Request"), button:has-text("Close")');
        await expect(resultBtn).toBeVisible({ timeout: 180000 });
        console.log("[TEST] Result button visible. Processing complete.");

        const resultText = await page.textContent('h2');
        console.log(`[TEST] Agent Decision: ${resultText}`);

        // 6. Close the wizard (Reload page to clear modal and ensure fresh state)
        await page.reload();
        await expect(page.getByRole('heading', { name: 'Data Products Library' })).toBeVisible({ timeout: 10000 });

        // SWITCH TO ADMIN to view Command Center
        console.log("[TEST] Switching to Admin persona for Command Center verification...");
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });

        console.log("[TEST] Reloading page to apply Admin persona...");
        await page.reload();
        // await page.waitForLoadState('networkidle');

        console.log("[TEST] Navigating directly to Command Center requests...");
        await page.goto('/command-center/requests');
        await page.waitForURL('**/command-center/requests', { timeout: 15000 });
        // await page.waitForLoadState('networkidle');

        // Final wait for data synchronization with retry-reload logic
        console.log("[TEST] Verifying request persistence in Command Center...");
        let found = false;
        for (let i = 0; i < 5; i++) {
            try {
                // Wait for the requests to load from the DB
                await expect(page.getByText('Data Access Requests', { exact: true })).toBeVisible({ timeout: 15000 });

                // Try to find the product title in any request item
                const requestRow = page.locator('[data-testid^="request-item-"]').filter({ hasText: new RegExp(productTitle, 'i') });
                await expect(requestRow.first()).toBeVisible({ timeout: 10000 });
                found = true;
                break;
            } catch {
                if (i === 4) {
                    await page.screenshot({ path: `tests/failure-cc-requests-${Date.now()}.png` });
                }
                console.warn(`[TEST] Verification attempt ${i + 1} failed for ${productTitle}. Reloading...`);
                await page.reload();
                // await page.waitForLoadState('networkidle');
                await expect(page.getByText('Data Access Requests', { exact: true })).toBeVisible({ timeout: 15000 });
            }
        }

        if (!found) {
            console.log(`[TEST] Failed to find request for ${productTitle} after 3 attempts.`);
            throw new Error(`Request for ${productTitle} not found in Command Center.`);
        }

        // Check for status badge "APPROVED" or "ESCALATED" (as the AI agent processed it)
        const requestRow = page.locator('div.border').filter({ hasText: productTitle.trim() });
        const statusBadge = requestRow.locator('.badge, span').filter({ hasText: /APPROVED|ESCALATED/i });
        await expect(statusBadge.first()).toBeVisible({ timeout: 20000 });

        console.log(`[TEST] Ralph Loop verification successful for ${productTitle}. Agent status: ${await statusBadge.first().textContent()}`);
    });
});
