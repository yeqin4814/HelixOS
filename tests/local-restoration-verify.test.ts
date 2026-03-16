import { test, expect } from '@playwright/test';

const LOCAL_URL = 'http://localhost:3000';

test.describe('Local Landing Page Restoration Verification', () => {

    test('Verify Restored Content and Request Access Flow', async ({ page }) => {
        test.setTimeout(60000);
        console.log(`[TEST] Navigating to Local: ${LOCAL_URL}`);
        
        await page.goto(LOCAL_URL);
        
        // 1. Verify Branding and Aesthetic
        await expect(page.getByText('The Decision-Intelligence Operating System for Life Sciences')).toBeVisible();
        await expect(page.getByText('Agentic Intelligence Layer')).toBeVisible();
        await expect(page.getByText('Data Partnership Hub')).toBeVisible();
        await expect(page.getByText('Medical Evidence Center')).toBeVisible();
        
        console.log("[TEST] Aesthetic and primary sections verified.");

        // 2. Verify "Modular by Design" copy
        await expect(page.getByText('Modular by Design. Accelerated by our Vertical Foundations.')).toBeVisible();
        await expect(page.getByText('Flexible Modularity, No Lock-In')).toBeVisible();
        await expect(page.getByText('Unlimited Extensibility and Customization')).toBeVisible();
        await expect(page.getByText('Vertical Foundations to Accelerate Time to Value')).toBeVisible();
        
        console.log("[TEST] Modularity section copy verified.");

        // 3. Test Request Access Modal
        const requestAccessBtn = page.getByRole('button', { name: 'Request Access' });
        await requestAccessBtn.click();
        
        await expect(page.getByText('Join the waitlist for Helix OS Enterprise.')).toBeVisible();
        
        const nameInput = page.getByPlaceholder('e.g. Jean Dupont');
        const emailInput = page.getByPlaceholder('e.g. name@company.com');
        const submitBtn = page.getByRole('button', { name: 'Submit Request' });

        await nameInput.fill('Local Tester');
        await emailInput.fill('tester@zs.com');
        await submitBtn.click();

        // 4. Verify Success State
        await expect(page.getByText('Request Received')).toBeVisible({ timeout: 10000 });
        console.log("[TEST] Request access flow verified locally.");
    });

    test('Verify Login/Lock Screen Appearance', async ({ page }) => {
        await page.goto(LOCAL_URL);
        
        const loginBtn = page.getByRole('button', { name: 'Login' });
        await loginBtn.click();

        // Check for Lock Screen elements
        await expect(page.getByText('Secure Unified Data Operating System')).toBeVisible();
        console.log("[TEST] Lock screen appearance verified.");
    });
});
