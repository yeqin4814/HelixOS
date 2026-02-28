import { test, expect } from '@playwright/test';

test('US-011 & US-012: Scorecard Decomposition & Assistant Hardening', async ({ page }) => {
    // 0. Setup: Ensure we are in Management/Analyst persona & System is Unlocked
    await page.goto('/');
    await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.setItem('helix_demo_role', 'operations_lead');
        localStorage.setItem('helix_session_unlocked', 'true');
    });
    await page.reload();

    // 1. Navigate to Quality Center Fit Assessment
    await page.goto('/quality/fit-assessment?persona=management');
    await expect(page.getByText('Fitness Verification')).toBeVisible({ timeout: 30000 });

    // 2. Verify US-011: Scorecard Decomposition
    await expect(page.getByText('Data Trust Score')).toBeVisible();
    const scoreCircle = page.locator('svg circle').first();
    await expect(scoreCircle).toBeVisible();
    await expect(page.getByText('Timeliness')).toBeVisible();

    // 3. Verify US-012: Selection Assistant Hardening
    await expect(page.getByText('Quality Agent').first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByPlaceholder('Define your analysis intent…')).toBeVisible();

    // 4. Test Interaction Loop
    const suggestedAction = page.getByText('Assess Standard of Care Fit');
    await expect(suggestedAction).toBeVisible();

    // Get current message count
    const initialMessages = await page.locator('.rounded-2xl').count();

    await suggestedAction.click();

    // Wait for agent to respond (look for a NEW message bubble)
    await expect(async () => {
        const currentMessages = await page.locator('.rounded-2xl').count();
        expect(currentMessages).toBeGreaterThan(initialMessages);
    }).toPass({ timeout: 30000 });

    // Verify responsiveness: Resize to mobile (375px)
    await page.setViewportSize({ width: 375, height: 812 });
    // In mobile, ScoreCircle and DimensionMetrics should stack vertically
    // Check if they are visible
    await expect(page.getByText('Data Trust Score')).toBeVisible();
    await expect(page.getByText('Timeliness')).toBeVisible();

    // Return to desktop
    await page.setViewportSize({ width: 1280, height: 720 });
});
