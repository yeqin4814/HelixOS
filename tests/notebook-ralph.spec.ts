import { test, expect } from '@playwright/test';

test('simple test', async ({ page }) => {
    await page.goto('http://localhost:3000');
    expect(true).toBe(true);
});
