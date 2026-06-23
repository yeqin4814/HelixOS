import { test, expect } from '@playwright/test';

/**
 * Data Strategy Cockpit — disposition persistence (Data Council).
 *
 * Verifies the live, interactive slice end-to-end:
 * 1. The cockpit loads its board from the server action (live ledger fusion).
 * 2. Recording a disposition persists it (survives a full reload).
 * 3. Reopening a need clears the disposition.
 *
 * The board's needs come from the TA demand ledger, so this test is independent
 * of license-seed state — it only exercises the disposition round-trip.
 */
test.describe('Data Strategy Cockpit', () => {
    test('records and reopens a disposition (persists across reload)', async ({ page, context }) => {
        test.setTimeout(60000);

        // Disable the LLM residency heartbeat (see partnership-ralph-loop.test.ts).
        await page.addInitScript(() => {
            localStorage.setItem('HELIX_DISABLE_HEARTBEAT', 'true');
        });

        // Management persona unlock.
        await context.clearCookies();
        await page.goto('/data-strategy');
        await page.evaluate(() => {
            localStorage.setItem('helix_demo_role', 'management_user');
            localStorage.setItem('helix_session_unlocked', 'true');
        });
        await page.reload();
        await page.waitForLoadState('domcontentloaded');

        // Open the Strategy cockpit and wait for the live board to hydrate.
        await page.goto('/data-strategy?tool=strategy');
        await page.waitForLoadState('domcontentloaded');

        // Baseline reset: if a previous run left a persisted decision on the
        // selected need, reopen it before asserting the "record" state.
        const reopenExisting = page.getByRole('button', { name: 'Reopen' });
        if ((await reopenExisting.count()) > 0) {
            await reopenExisting.first().click();
        }

        // The inspector for the top need renders its disposition control set.
        await expect(page.getByText('Record a disposition')).toBeVisible({ timeout: 20000 });

        // Record a disposition (Defer to watch is always present and unambiguous).
        await page.getByRole('button', { name: 'Defer to watch' }).first().click();

        // Inspector flips to the decided state with a Reopen affordance.
        await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible({ timeout: 15000 });
        await expect(page.getByText('Disposition', { exact: true })).toBeVisible();

        // Persistence: a full reload must restore the recorded decision from the DB.
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
        await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible({ timeout: 20000 });

        // Reopen clears it — the control set returns.
        await page.getByRole('button', { name: 'Reopen' }).click();
        await expect(page.getByText('Record a disposition')).toBeVisible({ timeout: 15000 });

        console.log('[TEST] Strategy cockpit disposition round-trip verified.');
    });
});
