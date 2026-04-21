import { test, expect } from '@playwright/test';

/**
 * RESEARCH NOTEBOOK VERIFICATION LOOP
 * Targeted testing for:
 * 1. Notebook Creation (Persistence Check)
 * 2. Scout Search (Nexus Provider / Agentic Mesh Check)
 */

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000/research-notebook';

test.describe('Research Notebook Production Verification', () => {
  // Ensure tests run in order (Create -> Search)
  test.describe.configure({ mode: 'serial' });
  
  test.beforeEach(async ({ page }) => {
    // 0. Force Session Unlocked via LocalStorage Injection
    await page.goto(BASE_URL);
    await page.evaluate(() => {
        localStorage.setItem('helix_demo_role', 'operations_lead');
        localStorage.setItem('helix_session_unlocked', 'true');
        localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
    });
    
    // RELOAD to ensure the app picks up the localStorage before navigation
    await page.reload();
    await page.waitForLoadState('networkidle');

    // 1. Navigate to the research module and wait for stability
    await page.goto(`${BASE_URL}/notebook`);
    await page.waitForLoadState('networkidle');
  });

  test('should create a new research notebook and persist it', async ({ page }) => {
    // 1. Wait for and click New Notebook button
    // try multiple selectors to be robust
    const newButton = page.locator('button[data-testid="new-notebook-button"], button:has(svg.lucide-plus)').first();
    
    await newButton.waitFor({ state: 'visible', timeout: 15000 });
    await newButton.click();

    const notebookName = `Verification Notebook ${Date.now()}`;
    
    // 2. Fill the form in the modal
    const nameInput = page.locator('input[data-testid="notebook-name-input"], input[placeholder*="Notebook Name"]').first();
    await nameInput.waitFor({ state: 'visible' });
    await nameInput.fill(notebookName);
    
    // 3. Submit and wait for modal to close
    const submitBtn = page.locator('button[data-testid="create-notebook-submit"], button:has-text("Create"), button:has-text("Start Research")').first();
    await submitBtn.click();

    // 4. Verify the notebook appears in the list
    await expect(page.getByText(notebookName)).toBeVisible({ timeout: 20000 });
  });

  test('should perform a scout search and return results', async ({ page }) => {
    // 1. Select the first available notebook card to reach the scouter
    const notebookCard = page.locator('[data-testid^="notebook-card-"]').first();
    await notebookCard.waitFor({ state: 'visible', timeout: 15000 });
    await notebookCard.click();

    // 2. Wait for the Scouter to appear
    const searchInput = page.locator('input[data-testid="scout-search-input"], input[placeholder*="Search clinical registries"]').first();
    await searchInput.waitFor({ state: 'visible', timeout: 15000 });

    // 3. Perform a search
    await searchInput.fill('GLP-1 receptor agonists and neurodegeneration');
    
    const submitBtn = page.locator('button[data-testid="scout-submit-button"], button:has-text("Scout")').first();
    if (await submitBtn.isVisible()) {
        await submitBtn.click();
    } else {
        await searchInput.press('Enter');
    }

    // 4. Verify results appear in the Discovery Grid
    const findingCard = page.locator('[data-testid^="finding-card-"], .finding-card').first();
    await expect(findingCard).toBeVisible({ timeout: 30000 });
  });

});
