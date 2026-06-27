import { describe, expect, it } from 'vitest';

import {
  draftNeedContractFromBrief,
  type NeedContractDraft,
} from './need-contract-drafter';

describe('need-contract-drafter', () => {
  it('returns zero confidence and no fields for an empty brief', () => {
    const draft = draftNeedContractFromBrief('   ');
    expect(draft.overallConfidence).toBe(0);
    expect(Object.keys(draft.fields)).toHaveLength(0);
    expect(draft.fieldConfidence).toEqual({});
  });

  it('uses the brief as decision_intent with provenance', () => {
    const draft = draftNeedContractFromBrief(
      'Assess oncology cohort viability for the upcoming protocol.'
    );
    expect(draft.fields.decision_intent).toMatch(/oncology cohort viability/i);
    expect(draft.fieldConfidence.decision_intent).toBeGreaterThan(0);
    expect(draft.provenance.decision_intent).toBeTruthy();
  });

  it('detects an identified-PII signal', () => {
    const draft = draftNeedContractFromBrief(
      'We need identifiable PHI for the patient outreach program.'
    );
    expect(draft.fields.pii_handling).toBe('identified');
    expect(draft.provenance.pii_handling).toMatch(/PHI|identif/i);
  });

  it('detects a deidentified-PII signal', () => {
    const draft = draftNeedContractFromBrief(
      'Use a de-identified dataset of adult patients.'
    );
    expect(draft.fields.pii_handling).toBe('deidentified');
  });

  it('extracts a non-US jurisdiction', () => {
    const draft = draftNeedContractFromBrief(
      'Cohort spans EU sites under GDPR constraints.'
    );
    expect(draft.fields.jurisdiction).toBe('EU');
    expect(draft.provenance.jurisdiction).toBeTruthy();
  });

  it('parses a dollar cost ceiling written as $75,000', () => {
    const draft = draftNeedContractFromBrief('Budget ceiling is $75,000 for this build.');
    expect(draft.fields.cost_ceiling_usd).toBe(75000);
  });

  it('parses a shorthand cost ceiling written as 50k', () => {
    const draft = draftNeedContractFromBrief('Keep cost under 50k.');
    expect(draft.fields.cost_ceiling_usd).toBe(50000);
  });

  it('parses retention and lookback day counts', () => {
    const draft = draftNeedContractFromBrief(
      'Retain data for 365 days with a 730 day lookback window.'
    );
    expect(draft.fields.retention_days).toBe(365);
    expect(draft.fields.lookback_days).toBe(730);
  });

  it('captures a population description when patients are mentioned', () => {
    const draft = draftNeedContractFromBrief(
      'Adults with type 2 diabetes who started metformin. Track adherence.'
    );
    expect(draft.fields.population_description).toMatch(/diabetes/i);
  });

  it('overall confidence rises as more fields are confidently extracted', () => {
    const sparse = draftNeedContractFromBrief('Look at something.');
    const rich = draftNeedContractFromBrief(
      'Assess adult diabetes patients in the EU using de-identified data, ' +
        'retain for 365 days, budget $75,000.'
    );
    expect(rich.overallConfidence).toBeGreaterThan(sparse.overallConfidence);
    expect(rich.overallConfidence).toBeLessThanOrEqual(1);
  });

  it('every drafted field has a matching confidence and provenance entry', () => {
    const draft: NeedContractDraft = draftNeedContractFromBrief(
      'Assess adult diabetes patients in the EU using de-identified data, ' +
        'retain for 365 days, lookback 730 days, budget $75,000.'
    );
    for (const key of Object.keys(draft.fields) as Array<keyof typeof draft.fields>) {
      expect(draft.fieldConfidence[key]).toBeGreaterThan(0);
      expect(draft.provenance[key]).toBeTruthy();
    }
  });
});
