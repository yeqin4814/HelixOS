import type { LifecycleState } from "@helix/protocol"

export type ApprovalCardType =
  | "queue-summary"
  | "risk-compliance"
  | "candidate-decision"
  | "evidence-trace"
  | "policy-check"
  | "actions"

export type ApprovalActionType =
  | "approve"
  | "regenerate"
  | "override"
  | "route-compliance"

export interface ApprovalAction {
  type: ApprovalActionType
  label: string
  disabled?: boolean
}

export interface ApprovalCard {
  id: string
  type: ApprovalCardType
  title: string
  lines: string[]
  disclaimer?: string
  actions?: ApprovalAction[]
}

export interface ApprovalTurnViewModel {
  turnId: string
  status: "idle" | "running" | "ready"
  summary: string
  cards: ApprovalCard[]
  /** Set after a successful approval action — drives the signed-by badge. */
  signedBy?: string
  signedAt?: string
}

export function isApprovalIntent(query: string): boolean {
  const lower = query.toLowerCase()
  return [
    "approve",
    "approval",
    "sign-off",
    "signoff",
    "blocked",
    "gate",
    "compliance",
    "risk",
    "backlog",
    "sla",
  ].some((keyword) => lower.includes(keyword))
}

export function buildApprovalTurn(params: {
  query: string
  running: boolean
  lifecycle: LifecycleState | null
  phaseCount: number
  toolCount: number
  signedBy?: string
  signedAt?: string
}): ApprovalTurnViewModel {
  const { query, running, lifecycle, phaseCount, toolCount, signedBy, signedAt } = params
  const status: ApprovalTurnViewModel["status"] = running ? "running" : "ready"
  const queueCount = running ? "Scanning…" : String(Math.max(1, phaseCount || 1))
  const highRisk = running ? "Scanning…" : String(Math.max(1, toolCount || 1))
  const lifecycleLabel = lifecycle ?? "draft"

  return {
    turnId: `approval-${Math.max(phaseCount, 1)}-${Math.max(toolCount, 1)}`,
    status,
    ...(signedBy ? { signedBy, signedAt } : {}),
    summary: running
      ? "Building approval card sequence from live agent events."
      : "Approval recommendation is prepared and awaiting explicit human action.",
    cards: [
      {
        id: "queue-summary",
        type: "queue-summary",
        title: "Queue Summary",
        lines: [
          `Pending gates: ${queueCount}`,
          `High-risk gates: ${highRisk}`,
          "SLA breaches: preliminary estimate",
        ],
      },
      {
        id: "risk-compliance",
        type: "risk-compliance",
        title: "Risk & Compliance",
        lines: [
          `Current lifecycle: ${lifecycleLabel}`,
          "Policy checks: staged for deterministic evaluation",
          "Missing evidence: reviewer confirmation required",
        ],
      },
      {
        id: "candidate-decision",
        type: "candidate-decision",
        title: "Candidate Decision",
        lines: [
          `Intent observed: \"${query.trim()}\"`,
          "Proposed action: approve with reviewer confirmation",
          "Confidence: recommendation-only",
        ],
        disclaimer:
          "Recommendation only. Final verdict remains in deterministic gate operations.",
      },
      {
        id: "evidence-trace",
        type: "evidence-trace",
        title: "Evidence Trace",
        lines: [
          "Citations and version anchors are staged in editor/version-control surfaces.",
          "Attribution chain is preserved through Protocol Editor signatures.",
        ],
      },
      {
        id: "policy-check",
        type: "policy-check",
        title: "Policy Check",
        lines: [
          running
            ? "Policy evaluation in progress…"
            : `Policy compliance: ${lifecycleLabel === "approved" ? "Passed" : "Pending reviewer sign-off"}`,
          "Missing evidence: statistical boundary document, IRB waiver confirmation",
          "Required signatory: study statistician + medical monitor",
        ],
      },
      {
        id: "actions",
        type: "actions",
        title: "Action",
        lines: ["Select an action to continue (wiring added in Slice 2)."],
        actions: [
          { type: "approve", label: "Approve", disabled: running },
          { type: "regenerate", label: "Regenerate recommendation", disabled: running },
          { type: "override", label: "Manual override", disabled: running },
          { type: "route-compliance", label: "Route to compliance reviewer", disabled: running },
        ],
      },
    ],
  }
}
