import { test, expect } from '@playwright/test';

test.describe('Agent Hardening Verification', () => {
  test('should verify all platform agents are registered and stateful', async ({ page }) => {
    // Navigate to the Governance or Agent Dashboard if it exists
    await page.goto('http://localhost:3000/governance/agents');
    await page.waitForLoadState('networkidle');

    // Check for the new Concierge Agents
    await expect(page.locator('text=Marketplace Agent')).toBeVisible();
    await expect(page.locator('text=Registry Agent')).toBeVisible();

    // Check for others
    await expect(page.locator('text=JARVIS')).toBeVisible();
    await expect(page.locator('text=Trust Broker')).toBeVisible();
    
    // Verify reliability tiers (Platinum/Gold) are displayed correctly
    await expect(page.locator('text=Platinum').first()).toBeVisible();
  });

  test('should execute a marketplace discovery query via the concierge', async ({ page }) => {
    await page.goto('http://localhost:3000/marketplace');
    await page.waitForLoadState('networkidle');

    // Find the concierge input
    const input = page.locator('placeholder="Ask the Marketplace Concierge..."');
    await input.fill('Find oncology EHR datasets');
    await input.press('Enter');

    // Wait for the graph execution to reflect in UI
    await expect(page.locator('text=Discovery Intent Detected')).toBeVisible();
    await expect(page.locator('text=Oncology EHR Gold v3')).toBeVisible();
    await expect(page.locator('text=Scoring complete')).toBeVisible();
  });
});
