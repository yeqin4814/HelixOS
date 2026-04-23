const { test, expect } = require('@playwright/test');

test('dummy test', async ({ page }) => {
  expect(1).toBe(1);
});
