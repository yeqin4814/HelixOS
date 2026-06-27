import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CLIENT_POLICY_PROFILE,
  buildNeedContractFromForm,
  computeFormPolicyWarnings,
  emptyNeedContractForm,
  validateNeedContractForm,
  type NeedContractFormState,
} from './need-contract-form-model';

const validForm: NeedContractFormState = {
  decision_intent: 'Assess protocol cohort viability',
  stakeholder: 'Clinical Ops',
  population_description: 'Adults with inclusion criteria',
  omop_filters: 'condition:123',
  code_lists: 'icd10:E11',
  measure_name: 'Cohort size',
  measure_definition: 'Eligible patient count',
  measure_unit: 'count',
  baseline_date: '2026-01-01',
  lookback_days: 365,
  freshness_cadence_hours: 24,
  atomic_unit: 'patient',
  dimensions: 'site',
  pii_handling: 'deidentified',
  jurisdiction: 'US',
  retention_days: 180,
  allowed_uses: 'analysis',
  min_completeness_pct: 95,
  max_latency_hours: 48,
  quality_score: 90,
  cost_ceiling_usd: 10000,
  expected_roi_usd: 75000,
  created_by: 'owner@helix.ai',
};

describe('need-contract-form-model', () => {
  it('emptyNeedContractForm has sane numeric defaults and empty strings', () => {
    const empty = emptyNeedContractForm();
    expect(empty.decision_intent).toBe('');
    expect(empty.pii_handling).toBe('deidentified');
    expect(empty.lookback_days).toBe(0);
    expect(empty.freshness_cadence_hours).toBeGreaterThan(0);
  });

  it('builds a schema-valid NeedContract from a complete form', () => {
    const result = buildNeedContractFromForm(validForm, {
      id: '11111111-1111-4111-8111-111111111111',
      createdAt: '2026-06-27T00:00:00Z',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.needContract.status).toBe('draft');
      expect(result.needContract.population.omop_filters).toEqual(['condition:123']);
      expect(result.needContract.measures).toHaveLength(1);
      expect(result.needContract.policy_envelope.allowed_uses).toEqual(['analysis']);
    }
  });

  it('splits comma/newline lists and trims empties', () => {
    const result = buildNeedContractFromForm(
      { ...validForm, omop_filters: 'a, b,\n c ,', code_lists: '' },
      { id: '11111111-1111-4111-8111-111111111111', createdAt: '2026-06-27T00:00:00Z' }
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.needContract.population.omop_filters).toEqual(['a', 'b', 'c']);
      expect(result.needContract.population.code_lists).toEqual([]);
    }
  });

  it('returns field errors for missing required fields', () => {
    const errors = validateNeedContractForm({ ...emptyNeedContractForm() });
    expect(errors.decision_intent).toBeTruthy();
    expect(errors.stakeholder).toBeTruthy();
    expect(errors.created_by).toBeTruthy();
  });

  it('flags ROI must exceed cost ceiling as a field error', () => {
    const errors = validateNeedContractForm({
      ...validForm,
      cost_ceiling_usd: 80000,
      expected_roi_usd: 50000,
    });
    expect(errors.expected_roi_usd).toMatch(/exceed|greater/i);
  });

  it('build fails (not ok) when the assembled contract violates schema invariants', () => {
    const result = buildNeedContractFromForm(
      { ...validForm, cost_ceiling_usd: 80000, expected_roi_usd: 50000 },
      { id: '11111111-1111-4111-8111-111111111111', createdAt: '2026-06-27T00:00:00Z' }
    );
    expect(result.ok).toBe(false);
  });

  it('computes no policy warnings for a low-risk deidentified US form', () => {
    const warnings = computeFormPolicyWarnings(validForm, DEFAULT_CLIENT_POLICY_PROFILE);
    expect(warnings).toHaveLength(0);
  });

  it('warns when cost ceiling exceeds the low-risk threshold', () => {
    const warnings = computeFormPolicyWarnings(
      { ...validForm, cost_ceiling_usd: 90000 },
      DEFAULT_CLIENT_POLICY_PROFILE
    );
    expect(warnings.join(' ')).toMatch(/low-risk/i);
  });

  it('warns when identified PII is selected under a deidentified-only policy', () => {
    const warnings = computeFormPolicyWarnings(
      { ...validForm, pii_handling: 'identified' },
      DEFAULT_CLIENT_POLICY_PROFILE
    );
    expect(warnings.join(' ')).toMatch(/identified PII/i);
  });

  it('warns when jurisdiction is outside the allowed list', () => {
    const warnings = computeFormPolicyWarnings(
      { ...validForm, jurisdiction: 'CN' },
      DEFAULT_CLIENT_POLICY_PROFILE
    );
    expect(warnings.join(' ')).toMatch(/jurisdiction/i);
  });

  // Partial-fallback branch: an INCOMPLETE form cannot assemble into a valid
  // NeedContract, so computeFormPolicyWarnings must still surface policy issues
  // via its field-level fallback (the exact path where client/server drift hides).
  describe('partial-fallback branch (incomplete form)', () => {
    const incomplete = { ...emptyNeedContractForm(), jurisdiction: 'US' };

    it('returns no warnings for a low-risk incomplete form', () => {
      // emptyNeedContractForm is deidentified/US/180d/$0 -> low risk
      expect(computeFormPolicyWarnings(incomplete, DEFAULT_CLIENT_POLICY_PROFILE)).toHaveLength(0);
    });

    it('warns on identified PII even when the form is incomplete', () => {
      const warnings = computeFormPolicyWarnings(
        { ...incomplete, pii_handling: 'identified' },
        DEFAULT_CLIENT_POLICY_PROFILE
      );
      expect(warnings.join(' ')).toMatch(/identified PII/i);
    });

    it('warns on disallowed jurisdiction even when the form is incomplete', () => {
      const warnings = computeFormPolicyWarnings(
        { ...incomplete, jurisdiction: 'CN' },
        DEFAULT_CLIENT_POLICY_PROFILE
      );
      expect(warnings.join(' ')).toMatch(/jurisdiction/i);
    });

    it('warns on over-threshold cost and retention even when the form is incomplete', () => {
      const warnings = computeFormPolicyWarnings(
        { ...incomplete, cost_ceiling_usd: 90000, retention_days: 9999 },
        DEFAULT_CLIENT_POLICY_PROFILE
      );
      expect(warnings.join(' ')).toMatch(/low-risk policy threshold/i);
      expect(warnings.join(' ')).toMatch(/retention days/i);
    });

    it('partial fallback agrees with the full check on the same policy fields', () => {
      // Same policy-relevant values, once incomplete (fallback) and once complete (full).
      const fields = { jurisdiction: 'CN', cost_ceiling_usd: 90000 };
      const partial = computeFormPolicyWarnings(
        { ...incomplete, ...fields },
        DEFAULT_CLIENT_POLICY_PROFILE
      );
      const full = computeFormPolicyWarnings(
        { ...validForm, ...fields },
        DEFAULT_CLIENT_POLICY_PROFILE
      );
      expect(new Set(partial)).toEqual(new Set(full));
    });
  });
});
