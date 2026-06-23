import { test, expect } from '@playwright/test';

/**
 * Portfolio Auditor — live audit queue + decision persistence (Data Council).
 *
 * Verifies the live slice end-to-end:
 * 1. The queue loads from the server action (pending requests audited against
 *    the live license ledger).
 * 2. Recording a decision persists it (survives a full reload).
 * 3. Reopening a request clears the decision.
 */
test.describe('Portfolio Auditor queue', () => {
    test('records and reopens an audit decision (persists across reload)', async ({ page, context }) => {
        test.setTimeout(60000);

        await page.addInitScript(() => {
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        await context.clearCookies();
        await page.goto('/data-strategy');
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'management_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('domcontentloaded');

        await page.goto('/data-strategy?tool=portfolio');
        await page.waitForLoadState('domcontentloaded');

        // Baseline reset: if a prior run persisted a decision on the selected
        // request, reopen it so this test always starts from record-state.
        const reopenExisting = page.getByRole('button', { name: 'Reopen' });
        if ((await reopenExisting.count()) > 0) {
            await reopenExisting.first().click();
        }

        // The inspector for the top request renders its decision control set.
        await expect(page.getByText('Record a decision')).toBeVisible({ timeout: 20000 });

        // Record a decision (Hold for review is always present and unambiguous).
        await page.getByRole('button', { name: 'Hold for review' }).first().click();

        await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Decision', { exact: true })).toBeVisible();

        // Persistence: a full reload must restore the recorded decision from the DB.
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
        await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible({ timeout: 20000 });

        // Reopen clears it — the control set returns.
        await page.getByRole('button', { name: 'Reopen' }).click();
        await expect(page.getByText('Record a decision')).toBeVisible({ timeout: 15000 });

        console.log('[TEST] Portfolio Auditor decision round-trip verified.');
    });
});
