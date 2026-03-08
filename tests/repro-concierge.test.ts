import { test, expect } from '@playwright/test';

test('Marketplace Concierge Repro', async ({ page }) => {
    test.setTimeout(120000); // 2 minutes for cold start and agent orchestration
    // 0. Initial Role set with high timeout for cold start
    await page.goto('/marketplace', { timeout: 60000 });
    await page.evaluate(() => {
        localStorage.setItem('helix_demo_role', 'business_user');
        localStorage.setItem('helix_session_unlocked', 'true');
    });
    await page.reload({ timeout: 60000 });
    await page.waitForTimeout(5000);

    // Enable console logging
    page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));
    page.on('pageerror', error => {
        console.log(`[Browser Error CRASH]: ${error.message}`);
        throw error;
    });

    // 1. Click Concierge Button
    console.log("[TEST] Page content loaded. Printing body text...");
    const bodyText = await page.innerText('body');
    console.log(`[TEST] Body Text Length: ${bodyText.length}`);
    if (bodyText.includes("Application error")) {
        console.log("[TEST] DETECTED APPLICATION ERROR IN UI");
    }

    const conciergeBtn = page.getByText('Concierge').first();
    await expect(conciergeBtn).toBeVisible();
    await conciergeBtn.click();

    // 2. Check if modal opens
    await expect(page.getByRole('dialog')).toBeVisible();
    console.log("[TEST] Modal opened.");

    // 3. Enter intent
    console.log("[TEST] Entering intent...");
    const textarea = page.locator('textarea');
    await expect(textarea).toBeVisible();
    await textarea.fill("I need oncology data for EU trials");
    await page.keyboard.press('Enter');

    // 4. Wait for results
    console.log("[TEST] Waiting for results...");
    await expect(page.getByText('Pharma Quality Excellence').first()).toBeVisible({ timeout: 45000 });
    console.log("[TEST] Results loaded.");

    // 6. Click "Open Asset" or "Request Access" on an asset
    console.log("[TEST] Waiting for action button (Open Asset or Request Access)...");
    const actionBtn = page.locator('button:has-text("Open Asset"), button:has-text("Request Access")').first();
    await expect(actionBtn).toBeVisible({ timeout: 45000 });
    const btnText = await actionBtn.innerText();
    console.log(`[TEST] Clicking ${btnText}...`);
    await actionBtn.click();

    // 7. Check if Autonomous Broker appears
    await expect(page.getByText('Autonomous Broker')).toBeVisible({ timeout: 10000 });
    console.log("[TEST] Autonomous Broker opened.");
});
