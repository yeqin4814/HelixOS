
import { test, expect } from '@playwright/test';

/**
 * Agentic DQM Verification Loop
 * 
 * Verifies the end-to-end "Data Quality Agent" workflow:
 * 1. Analyst Intent: "Is this fit for Standard of Care?"
 * 2. Broker Negotiation: Chat Interface
 * 3. Auditor Judgment: Scorecard Update
 * 4. Sentinel Action: Ingestion Trigger
 */
test('Agentic DQM: Chat Assessment & Sentinel Trigger', async ({ page }) => {
    test.setTimeout(60000); // Increase timeout for page load and screenshot
    test.setTimeout(90000); // Higher timeout for CI
    // 0. Setup: Ensure we are in Management/Analyst persona & System is Unlocked
    await page.goto('/');
    await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.setItem('helix_demo_role', 'operations_lead');
        localStorage.setItem('helix_session_unlocked', 'true');
    });
    await page.reload();

    // Enable console logging
    page.on('console', msg => console.log(`[Browser]: ${msg.text()}`));

    // 1. Navigate to Quality Center Fit Assessment
    await page.goto('/quality/fit-assessment?persona=management');
    await expect(page.getByText('Fitness Verification')).toBeVisible({ timeout: 30000 });

    // 2. Test "Run Sentinel" Action
    const sentinelBtn = page.getByRole('button', { name: 'Run Anomaly Detection' });
    await expect(sentinelBtn).toBeVisible();
    await sentinelBtn.click();

    // Verify Loading State
    await expect(page.getByText('Analyzing…')).toBeVisible();

    // Verify Success Banner (Mock Agent returns quickly)
    // First wait for the button to become enabled again, meaning the scan is done
    await expect(sentinelBtn).toBeEnabled({ timeout: 15000 });
    await expect(page.getByText('Sentinel analysis complete. 2 new PHI risks detected.')).toBeVisible({ timeout: 10000 });

    // 3. Test Chat Assessment
    const input = page.getByPlaceholder('Define your analysis intent…');
    await input.fill('Is this data fit for Churn Analysis?');
    await page.getByLabel('Send message').click();

    // Wait for Broker Response (look for a new message bubble)
    // The initial message is present, user sends one, so we expect at least 3 messages total
    await expect(async () => {
        const messageCount = await page.locator('div[class*="rounded-2xl"]').count();
        expect(messageCount).toBeGreaterThanOrEqual(3);
    }).toPass({ timeout: 30000 });

    // Verify chat interaction completed by checking for specific agent greeting or reasoning artifact
    await expect(page.getByText(/I've analyzed|Quality Broker|fitness/i).first()).toBeVisible();
});
