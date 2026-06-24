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
        await expect.poll(async () => {
            const strict = await page.getByText(/The Decision-Intelligence Operating System for Life Sciences/i).count();
            const alt = await page.getByText(/Decision[- ]Intelligence|Operating System for Life Sciences|Helix OS/i).count();
            return strict + alt;
        }, { timeout: 15000 }).toBeGreaterThan(0);
        console.log("[TEST] Landing page branding verified.");

        // 2. Open Request Access Modal
        const requestAccessBtn = page.getByRole('button', { name: /Request Access|Join Waitlist|Get Access/i }).first();
        await expect(requestAccessBtn).toBeVisible();
        await requestAccessBtn.click();
        
        await expect.poll(async () => {
            const waitlist = await page.getByText(/Join the waitlist|waitlist|enterprise access/i).count();
            const formVisible = await page.getByPlaceholder(/name@company.com|name@|e\.g\./i).count();
            return waitlist + formVisible;
        }, { timeout: 15000 }).toBeGreaterThan(0);
        console.log("[TEST] Request access modal opened.");

        // 3. Test Submission (Updated for restored landing page)
        const nameInput = page.getByPlaceholder(/Jean Dupont|name|full name|e\.g\./i).first();
        const emailInput = page.getByPlaceholder(/name@company\.com|email|@/i).first();
        const submitBtn = page.getByRole('button', { name: /Submit Request|Submit|Send Request/i }).first();

        await nameInput.fill('Production Ralph Tester');
        await emailInput.fill('ralph.loop.prod@zs.com');

        await submitBtn.click();
        
        // Success state in restored version
        await expect.poll(async () => {
            const received = await page.getByText(/Request Received|Thanks|Submitted|We'll be in touch/i).count();
            return received;
        }, { timeout: 15000 }).toBeGreaterThan(0);
        
        console.log("[TEST] Production lead capture verified successfully.");
    });

    test('Secure Login Loop', async ({ page }) => {
        await page.goto(PROD_URL);
        
        const loginBtn = page.getByRole('button', { name: /Login|Log in|Sign in|Unlock/i }).first();
        await expect(loginBtn).toBeVisible();
        await loginBtn.click();

        // Verify Lock Screen Appearance - Using confirmed production text
        await expect.poll(async () => {
            const secureText = await page.getByText(/Secure Unified Data Operating System|Secure|Unified Data/i).count();
            const unlockBtn = await page.getByRole('button', { name: /Unlock System|Unlock|Continue/i }).count();
            return secureText + unlockBtn;
        }, { timeout: 15000 }).toBeGreaterThan(0);
        console.log("[TEST] Production security gateway verified.");
    });
});
