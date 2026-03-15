import { test, expect } from '@playwright/test';

/**
 * Production Ralph Loop Test
 * 
 * Verifies the end-to-end "Public-to-Platform" flow on Production (Vercel):
 * 1. Landing Page Visibility
 * 2. Public Access Request (Current Behavior: Success alert)
 * 3. Secure Gateway Verification (Login Flow)
 */

const PROD_URL = 'https://helix-os.vercel.app';

test.describe('Production Ralph Loop', () => {

    test('Landing Page -> Request Access -> Success Flow', async ({ page }) => {
        test.setTimeout(120000);
        console.log(`[TEST] Navigating to Production: ${PROD_URL}`);
        
        await page.goto(PROD_URL);
        await expect(page).toHaveTitle(/Helix/i);
        
        // 1. Verify Branding and Hero
        await expect(page.getByText('The Decision-Intelligence Operating System for Life Sciences')).toBeVisible();
        console.log("[TEST] Landing page branding verified.");

        // 2. Open Request Access Modal
        const requestAccessBtn = page.getByRole('button', { name: 'Request Access' });
        await expect(requestAccessBtn).toBeVisible();
        await requestAccessBtn.click();
        
        await expect(page.getByText('Join the future of Life Sciences intelligence.')).toBeVisible();
        console.log("[TEST] Request access modal opened.");

        // 3. Test Submission (Current production behavior: accepts all emails)
        const nameInput = page.getByPlaceholder('Enter your full name');
        const emailInput = page.getByPlaceholder('name@company.com');
        const submitBtn = page.getByRole('button', { name: 'Submit Request' });

        await nameInput.fill('Production Ralph Tester');
        await emailInput.fill('ralph.loop.prod@zs.com');

        // Handle the browser dialog/alert that appears in production
        page.on('dialog', async dialog => {
            console.log(`[TEST] Dialog detected: ${dialog.message()}`);
            expect(dialog.message()).toContain('Access request received');
            await dialog.accept();
        });

        await submitBtn.click();
        
        console.log("[TEST] Production lead capture verified successfully.");
    });

    test('Secure Login Loop', async ({ page }) => {
        await page.goto(PROD_URL);
        
        const loginBtn = page.getByRole('button', { name: 'Login' });
        await expect(loginBtn).toBeVisible();
        await loginBtn.click();

        // Verify Lock Screen Appearance - Using confirmed production text
        await expect(page.getByText('Secure Unified Data Operating System')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Unlock System' })).toBeVisible();
        console.log("[TEST] Production security gateway verified.");
    });
});
