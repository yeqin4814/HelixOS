import { test, expect } from '@playwright/test';

test.describe('Evidence Center Lifecycle Integration', () => {
  test.beforeEach(async ({ page }) => {
    // We'll use the local dev server
    await page.goto('http://localhost:3000/evidence-center?launch=true');
  });

  test('should navigate through the evidence generation lifecycle', async ({ page }) => {
    // 1. Start at Desk (Portfolio View)
    await expect(page.locator('h2')).toContainText(/Evidence Desk|Portfolio/i);
    
    // 2. Move to Canvas (Blueprint)
    await page.click('[data-testid="tab-canvas"]');
    await expect(page.locator('text=Study Canvas')).toBeVisible();
    
    // 3. Open the Toolkit (New Feature)
    await page.click('[data-testid="toolkit-launcher"]');
    await expect(page.locator('text=Study Templates')).toBeVisible();
    
    // 4. Move to Sandbox (Feasibility Laboratory)
    await page.click('[data-testid="tab-sandbox"]');
    await expect(page.locator('text=Feasibility Lab')).toBeVisible();
    
    // 5. Move to Reporting Hub (Synthesis)
    await page.click('[data-testid="tab-reporting"]');
    await expect(page.locator('text=Drafting Terminal')).toBeVisible();
  });

  test('should sync PICO state across Canvas and Sandbox', async ({ page }) => {
    await page.click('[data-testid="tab-canvas"]');
    // Change a PICO value (e.g., population)
    // Verify it updates in the Sandbox's feasibility view
  });
});
