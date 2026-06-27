import {
  approvalPolicyProfileSchema,
  evaluateNeedContractPolicyPrecheck,
  needContractSchema,
  type ApprovalPolicyProfile,
  type NeedContract,
} from '@/packages/domains/contracts/src/schemas';

/**
 * Flat, UI-friendly representation of a NeedContract intake form. Nested
 * contract structures (population, measures, policy_envelope, etc.) are
 * flattened to scalar inputs and re-assembled by `buildNeedContractFromForm`.
 */
export interface NeedContractFormState {
  decision_intent: string;
  stakeholder: string;
  population_description: string;
  omop_filters: string;
  code_lists: string;
  measure_name: string;
  measure_definition: string;
  measure_unit: string;
  baseline_date: string;
  lookback_days: number;
  freshness_cadence_hours: number;
  atomic_unit: string;
  dimensions: string;
  pii_handling: 'none' | 'deidentified' | 'identified';
  jurisdiction: string;
  retention_days: number;
  allowed_uses: string;
  min_completeness_pct: number;
  max_latency_hours: number;
  quality_score: number;
  cost_ceiling_usd: number;
  expected_roi_usd: number;
  created_by: string;
}

export type NeedContractFormErrors = Partial<
  Record<keyof NeedContractFormState, string>
>;

/**
 * Client-side mirror of the server DEFAULT_POLICY_PROFILE so the form can give
 * inline pre-approval feedback before the request is sent. The server remains
 * the source of truth and re-checks on POST.
 */
export const DEFAULT_CLIENT_POLICY_PROFILE: ApprovalPolicyProfile =
  approvalPolicyProfileSchema.parse({
    version: '1.0.0',
    allows_identified_pii: false,
    allowed_jurisdictions: ['US'],
    max_retention_days: 365,
    low_risk_max_cost_usd: 50000,
    require_human_if_policy_exception: true,
  });

export function emptyNeedContractForm(): NeedContractFormState {
  return {
    decision_intent: '',
    stakeholder: '',
    population_description: '',
    omop_filters: '',
    code_lists: '',
    measure_name: '',
    measure_definition: '',
    measure_unit: '',
    baseline_date: '',
    lookback_days: 0,
    freshness_cadence_hours: 24,
    atomic_unit: '',
    dimensions: '',
    pii_handling: 'deidentified',
    jurisdiction: 'US',
    retention_days: 180,
    allowed_uses: '',
    min_completeness_pct: 90,
    max_latency_hours: 48,
    quality_score: 80,
    cost_ceiling_usd: 0,
    expected_roi_usd: 0,
    created_by: '',
  };
}

/** Split a comma/newline-delimited list into trimmed, non-empty entries. */
function splitList(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

export function validateNeedContractForm(
  form: NeedContractFormState
): NeedContractFormErrors {
  const errors: NeedContractFormErrors = {};

  const requireText = (key: keyof NeedContractFormState, label: string) => {
    if (!String(form[key] ?? '').trim()) {
      errors[key] = `${label} is required`;
    }
  };

  requireText('decision_intent', 'Decision intent');
  requireText('stakeholder', 'Stakeholder');
  requireText('population_description', 'Population description');
  requireText('measure_name', 'Measure name');
  requireText('measure_definition', 'Measure definition');
  requireText('measure_unit', 'Measure unit');
  requireText('baseline_date', 'Baseline date');
  requireText('atomic_unit', 'Atomic unit');
  requireText('jurisdiction', 'Jurisdiction');
  requireText('created_by', 'Created by');

  if (form.freshness_cadence_hours <= 0) {
    errors.freshness_cadence_hours = 'Freshness cadence must be greater than 0';
  }
  if (form.retention_days <= 0) {
    errors.retention_days = 'Retention days must be greater than 0';
  }
  if (form.max_latency_hours <= 0) {
    errors.max_latency_hours = 'Max latency must be greater than 0';
  }
  if (form.expected_roi_usd <= form.cost_ceiling_usd) {
    errors.expected_roi_usd = 'Expected ROI must exceed the cost ceiling';
  }

  return errors;
}

export type BuildNeedContractResult =
  | { ok: true; needContract: NeedContract }
  | { ok: false; error: string };

export function buildNeedContractFromForm(
  form: NeedContractFormState,
  meta: { id: string; createdAt: string }
): BuildNeedContractResult {
  const candidate = {
    id: meta.id,
    version: '1.0.0',
    decision_intent: form.decision_intent.trim(),
    stakeholder: form.stakeholder.trim(),
    population: {
      description: form.population_description.trim(),
      omop_filters: splitList(form.omop_filters),
      code_lists: splitList(form.code_lists),
    },
    measures: [
      {
        name: form.measure_name.trim(),
        definition: form.measure_definition.trim(),
        unit: form.measure_unit.trim(),
        acceptable_thresholds: [],
      },
    ],
    temporal: {
      baseline_date: form.baseline_date.trim(),
      lookback_days: form.lookback_days,
      freshness_cadence_hours: form.freshness_cadence_hours,
    },
    grain: {
      atomic_unit: form.atomic_unit.trim(),
      dimensions: splitList(form.dimensions),
    },
    policy_envelope: {
      pii_handling: form.pii_handling,
      jurisdiction: form.jurisdiction.trim(),
      retention_days: form.retention_days,
      allowed_uses: splitList(form.allowed_uses),
    },
    acceptance_gates: {
      min_completeness_pct: form.min_completeness_pct,
      max_latency_hours: form.max_latency_hours,
      quality_score: form.quality_score,
    },
    economic_bound: {
      cost_ceiling_usd: form.cost_ceiling_usd,
      expected_roi_usd: form.expected_roi_usd,
    },
    created_by: form.created_by.trim(),
    created_at: meta.createdAt,
    status: 'draft' as const,
  };

  const parsed = needContractSchema.safeParse(candidate);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid NeedContract' };
  }

  return { ok: true, needContract: parsed.data };
}

/**
 * Compute inline policy warnings for the current form. Reuses the same pure
 * precheck the server applies. Returns [] when the form would pass policy.
 * Falls back to a best-effort partial check if the form can't yet assemble
 * into a full contract (so warnings appear during editing).
 */
export function computeFormPolicyWarnings(
  form: NeedContractFormState,
  policyProfile: ApprovalPolicyProfile = DEFAULT_CLIENT_POLICY_PROFILE
): string[] {
  const built = buildNeedContractFromForm(form, {
    id: '00000000-0000-4000-8000-000000000000',
    createdAt: new Date(0).toISOString(),
  });

  if (built.ok) {
    return evaluateNeedContractPolicyPrecheck(built.needContract, policyProfile).reasons;
  }

  // Partial check on the policy-relevant fields while the form is incomplete.
  const reasons: string[] = [];
  if (form.pii_handling === 'identified' && !policyProfile.allows_identified_pii) {
    reasons.push('identified PII is not allowed by policy profile');
  }
  if (!policyProfile.allowed_jurisdictions.includes(form.jurisdiction.trim())) {
    reasons.push('jurisdiction is not allowed by policy profile');
  }
  if (form.retention_days > policyProfile.max_retention_days) {
    reasons.push('retention days exceed policy profile maximum');
  }
  if (form.cost_ceiling_usd > policyProfile.low_risk_max_cost_usd) {
    reasons.push('cost ceiling exceeds low-risk policy threshold');
  }
  return reasons;
}
