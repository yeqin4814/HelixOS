import { z } from 'zod';

const semverRegex = /^\d+\.\d+\.\d+$/;

const semverSchema = z.string().regex(semverRegex, 'version must follow semver x.y.z');

const uuidSchema = z.string().uuid();

const timestampSchema = z.string().min(1);

export const needContractStatusSchema = z.enum([
  'draft',
  'submitted',
  'approved',
  'active',
  'closed',
]);

export const capabilityContractStatusSchema = z.enum([
  'planned',
  'beta',
  'production',
  'deprecated',
]);

export const fitAssessmentRecommendationSchema = z.enum([
  'use_as_is',
  'buy_enrich',
  'build_new',
  'defer_reject',
]);

export const strategyDecisionStatusSchema = z.enum([
  'proposed',
  'under_review',
  'approved',
  'active',
  'cancelled',
]);

export const strategyDecisionTypeSchema = z.enum([
  'use_capability',
  'build_pipeline',
  'enrich_asset',
  'buy_dataset',
  'defer',
]);

export const outcomeReuseDecisionSchema = z.enum([
  'approved_for_reuse',
  'needs_improvement',
  'deprecated',
]);

export const needContractSchema = z
  .object({
    id: uuidSchema,
    version: semverSchema,
    decision_intent: z.string().min(1),
    stakeholder: z.string().min(1),
    population: z.object({
      description: z.string().min(1),
      omop_filters: z.array(z.string()),
      code_lists: z.array(z.string()),
    }),
    measures: z.array(
      z.object({
        name: z.string().min(1),
        definition: z.string().min(1),
        unit: z.string().min(1),
        acceptable_thresholds: z.array(z.string()).default([]),
      })
    ),
    temporal: z.object({
      baseline_date: z.string().min(1),
      lookback_days: z.number().int().nonnegative(),
      freshness_cadence_hours: z.number().int().positive(),
    }),
    grain: z.object({
      atomic_unit: z.string().min(1),
      dimensions: z.array(z.string()),
    }),
    policy_envelope: z.object({
      pii_handling: z.enum(['none', 'deidentified', 'identified']),
      jurisdiction: z.string().min(1),
      retention_days: z.number().int().positive(),
      allowed_uses: z.array(z.string()),
    }),
    acceptance_gates: z.object({
      min_completeness_pct: z.number().min(0).max(100),
      max_latency_hours: z.number().positive(),
      quality_score: z.number().min(0).max(100),
    }),
    economic_bound: z.object({
      cost_ceiling_usd: z.number().nonnegative(),
      expected_roi_usd: z.number(),
    }),
    created_by: z.string().min(1),
    created_at: timestampSchema,
    approved_by: z.string().optional(),
    approved_at: timestampSchema.optional(),
    closed_reason: z.string().optional(),
    status: needContractStatusSchema,
  })
  .superRefine((needContract, ctx) => {
    if (needContract.economic_bound.expected_roi_usd <= needContract.economic_bound.cost_ceiling_usd) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['economic_bound', 'expected_roi_usd'],
        message: 'expected ROI must be greater than cost ceiling',
      });
    }

    if (
      needContract.status === 'approved' &&
      (!needContract.approved_by || !needContract.approved_at)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'approved status requires approved_by and approved_at',
      });
    }

    if (needContract.status === 'closed' && !needContract.closed_reason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'closed status requires closed_reason',
      });
    }
  });

export const capabilityContractSchema = z.object({
  id: uuidSchema,
  version: semverSchema,
  producer: z.string().min(1),
  asset_type: z.enum(['pipeline', 'dataset', 'api', 'lakehouse_table']),
  semantic: z.object({
    entity_definition: z.string().min(1),
    omop_codification: z.string().min(1),
    provenance: z.string().min(1),
  }),
  schema: z.record(z.unknown()),
  quality_slo: z.object({
    completeness_pct: z.number().min(0).max(100),
    latency_p99_hours: z.number().positive(),
    dedup_confidence: z.number().min(0).max(1),
  }),
  refresh: z.object({
    cadence_hours: z.number().positive(),
    next_refresh_timestamp: timestampSchema,
    backfill_available: z.boolean(),
  }),
  availability: z.object({
    uptime_pct_slo: z.number().min(0).max(100),
    downtime_windows_utc: z.array(z.string()),
  }),
  cost: z.object({
    cost_per_gb_month: z.number().nonnegative(),
    cost_per_query: z.number().nonnegative(),
    billing_model: z.string().min(1),
  }),
  policy_appliance: z.object({
    pii_tags: z.array(z.string()),
    jurisdiction_restrictions: z.array(z.string()),
    audit_trail: z.boolean(),
  }),
  compliance_certifications: z.array(z.string()),
  lineage: z.object({
    upstream_dependencies: z.array(z.string()),
    last_modified_date: z.string().min(1),
    git_commit_hash: z.string().min(1),
  }),
  created_at: timestampSchema,
  status: capabilityContractStatusSchema,
});

export const fitAssessmentContractSchema = z.object({
  id: uuidSchema,
  need_contract_id: uuidSchema,
  capability_contract_id: uuidSchema,
  need_version: semverSchema,
  capability_version: semverSchema,
  assessment_date: timestampSchema,
  assessed_by: z.string().min(1),
  scores: z.object({
    semantic_fit: z.number().min(0).max(10),
    quality_fit: z.number().min(0).max(10),
    policy_fit: z.number().min(0).max(10),
    latency_fit: z.number().min(0).max(10),
    cost_fit: z.number().min(0).max(10),
    reuse_potential: z.number().min(0).max(10),
  }),
  overall_score: z.number().min(0).max(10),
  gaps: z.array(
    z.object({
      gap_type: z.string().min(1),
      severity: z.enum(['low', 'medium', 'high', 'critical']),
      remediation_path: z.string().min(1),
    })
  ),
  recommendation: fitAssessmentRecommendationSchema,
  rationale: z.string().min(1),
  status: z.enum(['draft', 'reviewed', 'decision_ready']),
});

export const strategyDecisionContractSchema = z.object({
  id: uuidSchema,
  need_contract_id: uuidSchema,
  fit_assessment_id: uuidSchema,
  decision_type: strategyDecisionTypeSchema,
  chosen_path: z.object({
    description: z.string().min(1),
    owner: z.string().min(1),
    milestones: z.array(
      z.object({
        name: z.string().min(1),
        due_date: timestampSchema,
        success_criteria: z.string().min(1),
      })
    ),
    cost_estimate_usd: z.number().nonnegative(),
    roi_estimate_usd: z.number(),
    timeline_weeks: z.number().int().positive(),
  }),
  compliance_gates: z.array(
    z.object({
      policy: z.string().min(1),
      required_approval_role: z.string().min(1),
      approval_status: z.enum(['pending', 'approved', 'rejected']),
      approver: z.string().optional(),
    })
  ),
  sla: z.object({
    delivery_date: timestampSchema,
    quality_guarantee: z.object({
      completeness_pct: z.number().min(0).max(100),
      latency_hours: z.number().positive(),
    }),
    support_window: z.string().min(1),
    escalation_path: z.string().min(1),
  }),
  risks: z.array(
    z.object({
      risk_type: z.string().min(1),
      probability: z.number().min(0).max(1),
      impact: z.number().min(0).max(1),
      mitigation: z.string().min(1),
    })
  ),
  contingency: z.string().min(1),
  approved_by: z.string().optional(),
  approved_at: timestampSchema.optional(),
  status: strategyDecisionStatusSchema,
});

export const outcomeContractSchema = z.object({
  id: uuidSchema,
  strategy_decision_id: uuidSchema,
  observation_window: z.object({
    start_date: z.string().min(1),
    end_date: z.string().min(1),
  }),
  actual_values: z.object({
    delivery_date: timestampSchema,
    actual_completeness_pct: z.number().min(0).max(100),
    actual_latency_p99_hours: z.number().nonnegative(),
    actual_cost_usd: z.number().nonnegative(),
    actual_roi_observed_usd: z.number(),
    data_quality_score: z.number().min(0).max(100),
  }),
  forecast_variance: z.object({
    delivery_variance_days: z.number().int(),
    cost_variance_pct: z.number(),
    roi_variance_pct: z.number(),
    quality_variance_pct: z.number(),
  }),
  user_satisfaction: z.object({
    nps_score: z.number().min(-100).max(100),
    qualitative_feedback: z.string(),
  }),
  incidents: z.array(
    z.object({
      date: z.string().min(1),
      type: z.string().min(1),
      severity: z.enum(['low', 'medium', 'high', 'critical']),
      resolution_time_hours: z.number().nonnegative(),
      rootcause: z.string().min(1),
    })
  ),
  lessons: z.array(z.string()),
  reuse_decision: outcomeReuseDecisionSchema,
  next_review_date: z.string().min(1),
  recorded_at: timestampSchema,
});

export const approvalPolicyProfileSchema = z.object({
  version: semverSchema,
  allows_identified_pii: z.boolean(),
  allowed_jurisdictions: z.array(z.string()).min(1),
  max_retention_days: z.number().int().positive(),
  low_risk_max_cost_usd: z.number().nonnegative(),
  require_human_if_policy_exception: z.boolean().default(true),
});

/**
 * Canonical default approval policy profile. Single source of truth shared by
 * the server-side NeedContract store and the client-side intake form so the
 * two policy prechecks can never silently drift. Pure (no I/O), safe to import
 * into client bundles.
 */
export const DEFAULT_POLICY_PROFILE: z.infer<typeof approvalPolicyProfileSchema> =
  approvalPolicyProfileSchema.parse({
    version: '1.0.0',
    allows_identified_pii: false,
    allowed_jurisdictions: ['US'],
    max_retention_days: 365,
    low_risk_max_cost_usd: 50000,
    require_human_if_policy_exception: true,
  });


export const agentActionRecordSchema = z.object({
  id: uuidSchema,
  action_name: z.string().min(1),
  actor: z.enum(['agent', 'human']),
  confidence: z.number().min(0).max(1),
  guardrail_checks: z.array(
    z.object({
      name: z.string().min(1),
      passed: z.boolean(),
      detail: z.string().optional(),
    })
  ),
  tool_calls: z.array(
    z.object({
      tool: z.string().min(1),
      status: z.enum(['success', 'failure']),
      metadata: z.record(z.unknown()).optional(),
    })
  ),
  result: z.enum(['success', 'failure', 'escalated']),
  created_at: timestampSchema,
});

export type NeedContract = z.infer<typeof needContractSchema>;
export type CapabilityContract = z.infer<typeof capabilityContractSchema>;
export type FitAssessmentContract = z.infer<typeof fitAssessmentContractSchema>;
export type StrategyDecisionContract = z.infer<typeof strategyDecisionContractSchema>;
export type OutcomeContract = z.infer<typeof outcomeContractSchema>;
export type ApprovalPolicyProfile = z.infer<typeof approvalPolicyProfileSchema>;
export type AgentActionRecord = z.infer<typeof agentActionRecordSchema>;
export type NeedContractStatus = z.infer<typeof needContractStatusSchema>;

const NEED_CONTRACT_STATUS_ORDER: NeedContractStatus[] = [
  'draft',
  'submitted',
  'approved',
  'active',
  'closed',
];

export function assertNeedContractStatusTransition(
  fromStatus: NeedContractStatus,
  toStatus: NeedContractStatus
): void {
  const fromIndex = NEED_CONTRACT_STATUS_ORDER.indexOf(fromStatus);
  const toIndex = NEED_CONTRACT_STATUS_ORDER.indexOf(toStatus);

  if (fromIndex === -1 || toIndex === -1 || toIndex !== fromIndex + 1) {
    throw new Error(
      `Invalid NeedContract status transition: ${fromStatus} -> ${toStatus}`
    );
  }
}

export function evaluateNeedContractPolicyPrecheck(
  need: NeedContract,
  policyProfile: ApprovalPolicyProfile
): { pass: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (
    need.policy_envelope.pii_handling === 'identified' &&
    !policyProfile.allows_identified_pii
  ) {
    reasons.push('identified PII is not allowed by policy profile');
  }

  if (!policyProfile.allowed_jurisdictions.includes(need.policy_envelope.jurisdiction)) {
    reasons.push('jurisdiction is not allowed by policy profile');
  }

  if (need.policy_envelope.retention_days > policyProfile.max_retention_days) {
    reasons.push('retention days exceed policy profile maximum');
  }

  if (need.economic_bound.cost_ceiling_usd > policyProfile.low_risk_max_cost_usd) {
    reasons.push('cost ceiling exceeds low-risk policy threshold');
  }

  return { pass: reasons.length === 0, reasons };
}

export function isLowRiskAccessGrant(params: {
  deidentified: boolean;
  preApprovedUseCase: boolean;
  estimatedCostUsd: number;
  requiresPolicyException: boolean;
  policyProfile: ApprovalPolicyProfile;
}): boolean {
  return (
    params.deidentified &&
    params.preApprovedUseCase &&
    params.estimatedCostUsd <= params.policyProfile.low_risk_max_cost_usd &&
    !(params.requiresPolicyException && params.policyProfile.require_human_if_policy_exception)
  );
}
