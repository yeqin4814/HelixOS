import { test, expect } from '@playwright/test';

/**
 * EVIDENCE CENTER GOVERNANCE E2E TESTS
 * 
 * Verifies the bifurcated research lifecycle:
 * 1. Action-Hub navigation and Portfolio view
 * 2. Discovery Lab (Exploratory) agile tracks
 * 3. Evidence Studio (Regulatory) gated tracks
 * 4. Feasibility Gates and Protocol Locking
 */

test.describe('Evidence Center Governance', () => {
    
    test.beforeEach(async ({ page }) => {
        // Authenticate as a researcher
        await page.addInitScript(() => {
            window.localStorage.setItem('helix_demo_role', 'researcher');
            window.localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.goto('/evidence-center');
    });

    test('should show the Action Hub with bifurcated research tracks', async ({ page }) => {
        // Verify we are on the Evidence Center root
        await expect(page.getByTestId('evidence-center-root')).toBeVisible();

        // Verify the Action Hub Portfolio is visible (The "Portfolio" view)
        await expect(page.getByRole('heading', { name: /Research Portfolio/i })).toBeVisible();
        
        // Verify the presence of both tracks
        await expect(page.getByText(/Exploratory Lab/i)).toBeVisible();
        await expect(page.getByText(/Evidence Studio/i)).toBeVisible();
    });

    test('should allow initiating an Exploratory study without gating', async ({ page }) => {
        // Click New Study / Design Wizard
        await page.getByRole('button', { name: /New Study/i }).click();

        // Select Exploratory Grade
        await page.getByRole('button', { name: /Discovery Lab/i }).click();

        // Verify we can proceed to study design
        await expect(page.getByText(/Study Canvas/i)).toBeVisible();
        
        // Exploratory studies should NOT show the "Feasibility Gate" block by default
        await expect(page.getByText(/Feasibility Locked/i)).not.toBeVisible();
    });

    test('should enforce Feasibility Gate for Regulatory studies', async ({ page }) => {
        // Click New Study
        await page.getByRole('button', { name: /New Study/i }).click();

        // Select Regulatory Grade
        await page.getByRole('button', { name: /Evidence Studio/i }).click();

        // Verify we are in the Studio/Canvas
        await expect(page.getByText(/Evidence Studio/i)).toBeVisible();

        // Try to access the Data Sandbox / Production Data
        await page.getByRole('button', { name: /Sandbox/i }).click();

        // Verify Feasibility Gate warning
        await expect(page.getByText(/Promotion Required/i)).toBeVisible();
        await expect(page.getByText(/Pass feasibility check to unlock production data/i)).toBeVisible();
    });

    test('should require Protocol Lock before unblinding production RWD', async ({ page }) => {
        // Assume we have a Regulatory study that passed feasibility
        // Navigate to a pre-set regulatory study (mocked state)
        await page.goto('/evidence-center?studyId=REG-001&grade=regulatory&feasibility=passed');

        // Go to Sandbox
        await page.getByRole('button', { name: /Sandbox/i }).click();

        // Verify Protocol Lock requirement
        await expect(page.getByText(/Protocol Lock Required/i)).toBeVisible();
        
        // Click Lock Protocol
        await page.getByRole('button', { name: /Lock Protocol/i }).click();

        // Verify access to production tools
        await expect(page.getByText(/Production RWD Unblinded/i)).toBeVisible();
    });
});
