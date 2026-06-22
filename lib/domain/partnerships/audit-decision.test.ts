import { describe, it, expect } from "vitest"
import {
  isAuditDecisionAction,
  auditDecisionLabel,
  AUDIT_DECISION_ACTIONS,
} from "@/lib/domain/partnerships/audit-decision"

describe("isAuditDecisionAction — server-boundary guard", () => {
  it("accepts exactly the three known actions", () => {
    expect(isAuditDecisionAction("reuse-internal")).toBe(true)
    expect(isAuditDecisionAction("approve-purchase")).toBe(true)
    expect(isAuditDecisionAction("hold")).toBe(true)
  })

  it("rejects unknown strings and non-strings", () => {
    expect(isAuditDecisionAction("buy-everything")).toBe(false)
    expect(isAuditDecisionAction("")).toBe(false)
    expect(isAuditDecisionAction(null)).toBe(false)
    expect(isAuditDecisionAction(undefined)).toBe(false)
    expect(isAuditDecisionAction(7)).toBe(false)
  })

  it("the action metadata matches the validated ids exactly", () => {
    for (const a of AUDIT_DECISION_ACTIONS) {
      expect(isAuditDecisionAction(a.id)).toBe(true)
      expect(auditDecisionLabel(a.id)).toBe(a.label)
    }
    expect(AUDIT_DECISION_ACTIONS).toHaveLength(3)
  })
})
