import { test, expect } from '@playwright/test';

/**
 * Athena Connector Ralph Loop
 * 
 * Verifies the end-to-end flow for OHDSI Athena:
 * 1. Configuration in Marketplace
 * 2. Connection/Health Check via Backend
 * 3. Live Concept Exploration
 */
test.describe('Athena Connector Ralph Loop', () => {

    test('Data Librarian Persona: Connect and Explore Athena', async ({ page, context }) => {
        test.setTimeout(60000);

        // 1. Setup Admin/Librarian Persona
        console.log("[TEST] Initializing Admin persona...");
        await context.clearCookies();
        await page.goto('/marketplace/connectors/athena');

        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'admin');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();

        // 2. Step 1: Configuration
        console.log("[TEST] Entering Athena configuration...");
        await expect(page.getByText('Base URL')).toBeVisible({ timeout: 15000 });

        const urlInput = page.getByPlaceholder('https://athena.clinivisa.com');
        await urlInput.clear();
        await urlInput.fill('https://athena.clinivisa.com');

        await page.getByRole('button', { name: 'Initialize' }).click();

        // 3. Step 2: Test Connection
        console.log("[TEST] Running Athena Health Check...");
        await expect.poll(async () => {
            const established = await page.getByText(/Connection Established/i).count();
            const connected = await page.getByText(/Connected successfully to OHDSI Athena|Connected successfully|Connected to OHDSI Athena/i).count();
            return established + connected;
        }, { timeout: 25000 }).toBeGreaterThan(0);

        // Navigate to Concept Explorer via the bottom navigation bar
        console.log("[TEST] Navigating to Explorer step...");
        // Use a more specific locator to avoid ambiguity with the 'Concept Explorer' step tab
        // The step progress tabs are disabled, so we want the active nav button
        const exploreBtn = page.locator('button:has-text("Explore")').last();
        await expect(exploreBtn).toBeVisible({ timeout: 15000 });
        await exploreBtn.click();

        // 4. Step 3: Concept Explorer
        console.log("[TEST] Verifying Concept Explorer...");
        const searchPlaceholder = 'Search concepts (e.g. Aspirin, Type 2 Diabetes)...';
        await expect(page.getByPlaceholder(searchPlaceholder)).toBeVisible();

        const searchInput = page.getByPlaceholder(searchPlaceholder);
        await searchInput.fill('Aspirin');
        await searchInput.press('Enter');

        // 5. Verify Results & Accuracy
        console.log("[TEST] Verifying Search Accuracy for 'Aspirin'...");
        // The first result should be the most relevant exact match (RxNorm aspirin)
        const firstResult = page.locator('.space-y-3 > div').first();
        await expect(firstResult).toContainText('aspirin', { ignoreCase: true });
        await expect(firstResult).toContainText('RxNorm');

        console.log("[RALPH LOOP] Athena Connector verified: Config -> Health -> High-Accuracy Search successful.");
    });
});
