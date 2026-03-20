import { test, expect } from '@playwright/test';

test('Verify Production Version', async ({ page }) => {
    await page.goto('https://helix-os.vercel.app');
    const footer = page.locator('footer');
    await expect(footer).toContainText('v1.0.1');
    console.log('✅ Verified: v1.0.1 found in footer');
});
