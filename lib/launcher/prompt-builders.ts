/**
 * Context-aware prompt generators for each launcher.
 * Returns arrays of prompts that animate in sequence.
 */

export function buildCommandCenterPrompts(): string[] {
  return [
    "What governance policies need urgent review in the next 30 days?",
    "Show me the highest-impact policy gaps affecting our roadmap.",
    "Which access decisions are stuck in queue and why?",
    "Draft a 1-pager on policy risks that could block next milestone.",
  ]
}

export function buildQualityPrompts(): string[] {
  return [
    "Which data assets have dropped below our trust threshold?",
    "Show me the lineage of the most recently flagged model.",
    "What fit gaps should we address before next deployment?",
    "Which incidents could have been prevented with better monitoring?",
  ]
}

export function buildDataCouncilPrompts(): string[] {
  return [
    "Which vendor partnerships are at risk of churn?",
    "Score our top 3 vendor candidates on readiness and ROI.",
    "What alliance opportunities are we missing in the next quarter?",
    "Which performance gaps should trigger remediation talks?",
  ]
}

export function buildProtocolEnginePrompts(therapeuticArea?: string, protocolName?: string): string[] {
  const ta = therapeuticArea || "this therapeutic area"
  const protocol = protocolName || "the selected protocol"

  return [
    `What evidence gaps for ${protocol} should we fill in the next phase?`,
    `Forge 3 protocol design scenarios for ${ta}, scored on feasibility and regulatory risk.`,
    `Draft an evidence integration memo with explicit asks for ${protocol}.`,
    `Which past ${ta} protocols succeeded due to early evidence planning?`,
  ]
}
