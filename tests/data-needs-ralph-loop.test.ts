import { test, expect } from '@playwright/test';

/**
 * Data Needs (M6 Phase 19) Ralph Loop
 *
 * Verifies the NeedContract intake -> policy precheck -> persistence -> pipeline
 * list flow end-to-end against a live server:
 * 1. Route renders the intake form + live policy pre-check banner.
 * 2. A low-risk, valid NeedContract submits successfully and appears in the
 *    request-pipeline list with a `draft` status badge.
 * 3. A high-cost contract trips the amber policy-warning banner (inline,
 *    pre-submit), proving the client mirror of the server precheck works.
 */

async function unlockSession(page: import('@playwright/test').Page) {
  await page.goto('/data-needs');
  await page.evaluate(() => {
    localStorage.setItem('helix_demo_role', 'admin');
    localStorage.setItem('helix_session_unlocked', 'true');
  });
  await page.reload();
}

async function fillNeedContractForm(
  page: import('@playwright/test').Page,
  overrides: { intent: string; costCeiling: string; roi: string }
) {
  await page.fill('#decision_intent', overrides.intent);
  await page.fill('#stakeholder', 'Clinical Ops');
  await page.fill('#created_by', 'ralph@helix.ai');
  await page.fill('#population_description', 'Adults meeting inclusion criteria');
  await page.fill('#measure_name', 'Cohort size');
  await page.fill('#measure_definition', 'Eligible patient count');
  await page.fill('#measure_unit', 'count');
  await page.fill('#baseline_date', '2026-01-01');
  await page.fill('#atomic_unit', 'patient');
  await page.fill('#jurisdiction', 'US');
  await page.fill('#cost_ceiling_usd', overrides.costCeiling);
  await page.fill('#expected_roi_usd', overrides.roi);
}

test.describe('Data Needs Ralph Loop', () => {
  test('Intake form renders with a live policy pre-check banner', async ({ page }) => {
    await unlockSession(page);

    await expect(page.getByLabel('NeedContract intake form')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/Submit need request/i)).toBeVisible({ timeout: 10000 });
    // Default form is low-risk (US / deidentified) -> green pass banner.
    await expect(page.getByText(/low-risk policy pre-check/i)).toBeVisible({ timeout: 10000 });

    console.log('[RALPH LOOP] Data Needs intake form + policy banner rendered.');
  });

  test('Submits a low-risk NeedContract and shows it in the pipeline', async ({ page }) => {
    await unlockSession(page);

    const intent = `Ralph cohort viability ${Date.now()}`;
    await fillNeedContractForm(page, { intent, costCeiling: '10000', roi: '75000' });

    // Green pass banner before submit.
    await expect(page.getByText(/low-risk policy pre-check/i)).toBeVisible({ timeout: 10000 });

    await page.getByRole('button', { name: /Submit need request/i }).click();

    // Success confirmation + the contract joins the pipeline list as a draft.
    await expect(page.getByText(/created as a draft/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(intent)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('draft', { exact: false }).first()).toBeVisible({ timeout: 10000 });

    console.log('[RALPH LOOP] NeedContract submitted and visible in pipeline.');
  });

  test('High-cost contract trips the amber policy-warning banner', async ({ page }) => {
    await unlockSession(page);

    await fillNeedContractForm(page, {
      intent: `Ralph high-cost ${Date.now()}`,
      costCeiling: '90000',
      roi: '200000',
    });

    // Cost ceiling above the $50k low-risk threshold -> amber warning inline.
    await expect(page.getByText(/Policy pre-check warnings/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/low-risk policy threshold/i)).toBeVisible({ timeout: 10000 });

    console.log('[RALPH LOOP] High-cost contract surfaced the policy-warning banner.');
  });
});
