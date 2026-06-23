import { test, expect } from '@playwright/test';

/**
 * TA Coverage — live triage board sharing the disposition ledger (Data Council).
 *
 * Verifies the live slice end-to-end:
 * 1. The coverage board loads from the server action (live FFP-delegated analysis
 *    merged with the disposition ledger).
 * 2. Recording an inline disposition persists and survives a reload.
 * 3. The decision is shared with the strategy cockpit (same need key) — it shows
 *    on the cockpit too.
 * 4. Reopening from the cockpit clears it everywhere.
 */
test.describe('TA Coverage triage board', () => {
    test('inline disposition persists and syncs with the strategy cockpit', async ({ page, context }) => {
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

        await page.goto('/data-strategy?tool=coverage');
        await page.waitForLoadState('domcontentloaded');

        // Baseline reset: coverage shares the strategy disposition ledger, so a
        // prior run may leave an inline "... · reopen" button selected.
        const reopenExisting = page.getByRole('button', { name: /· reopen/ });
        if ((await reopenExisting.count()) > 0) {
            await reopenExisting.first().click();
        }

        // The ranked board renders inline triage controls.
        await expect(page.getByText('ranked gap board · triage inline')).toBeVisible({ timeout: 20000 });

        // Record an inline disposition on the first gap (Defer to watch is always present).
        await page.getByRole('button', { name: 'Defer to watch' }).first().click();

        // The gap row collapses to a "<label> · reopen" affordance.
        await expect(page.getByRole('button', { name: /Defer to watch · reopen/ })).toBeVisible({ timeout: 15000 });

        // Persistence across reload.
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
        await expect(page.getByRole('button', { name: /Defer to watch · reopen/ })).toBeVisible({ timeout: 20000 });

        // Cross-view sync: the same decision shows on the strategy cockpit.
        await page.goto('/data-strategy?tool=strategy');
        await page.waitForLoadState('domcontentloaded');
        await expect(page.getByRole('button', { name: 'Reopen' }).first()).toBeVisible({ timeout: 20000 });

        // Clean up: reopen from the cockpit so the ledger returns to baseline.
        await page.getByRole('button', { name: 'Reopen' }).first().click();
        await expect(page.getByText('Record a disposition')).toBeVisible({ timeout: 15000 });

        console.log('[TEST] Coverage triage + cross-view sync verified.');
    });
});
