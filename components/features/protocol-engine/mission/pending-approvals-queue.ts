import type { TherapeuticArea } from "@helix/protocol"

export type RiskLevel = "high" | "medium" | "low"

export interface PendingApprovalEntry {
  protocolId: string
  studyCode: string
  title: string
  openGateCount: number
  ageHours: number
  riskLevel: RiskLevel
  lifecycle: string
}

function toRiskLevel(openGateCount: number): RiskLevel {
  if (openGateCount >= 3) return "high"
  if (openGateCount >= 2) return "medium"
  return "low"
}

/**
 * Build a sorted pending-approvals queue from the program portfolio.
 * Entries are sorted descending by openGateCount (risk), with age as a
 * secondary tie-breaker (older first). Protocols with no open gates are excluded.
 */
export function buildPendingApprovalsQueue(
  portfolio: TherapeuticArea[],
  now: string = new Date().toISOString(),
): PendingApprovalEntry[] {
  const nowMs = Date.parse(now)
  const entries: PendingApprovalEntry[] = []

  for (const ta of portfolio) {
    for (const program of ta.programs) {
      for (const protocol of program.protocols) {
        if (protocol.openGateCount === 0) continue

        const ageHours = (nowMs - Date.parse(protocol.updatedAt)) / (1000 * 60 * 60)

        entries.push({
          protocolId: protocol.id,
          studyCode: protocol.studyCode,
          title: protocol.title,
          openGateCount: protocol.openGateCount,
          ageHours: Math.round(ageHours * 10) / 10,
          riskLevel: toRiskLevel(protocol.openGateCount),
          lifecycle: protocol.lifecycle,
        })
      }
    }
  }

  // Primary sort: most gates first (highest risk).
  // Secondary sort: oldest first (highest SLA pressure).
  entries.sort((a, b) => {
    if (b.openGateCount !== a.openGateCount) return b.openGateCount - a.openGateCount
    return b.ageHours - a.ageHours
  })

  return entries
}
