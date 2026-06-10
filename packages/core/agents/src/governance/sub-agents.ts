/**
 * Governance Agent — Sub-Agents
 *
 * Lightweight sub-agent descriptors surfaced on Fleet Overwatch.
 * The underlying capabilities are owned by the platform Quality, KPI, and
 * Policy orchestrators; these descriptors give operators a governance-lane
 * view of the same fleet.
 */

export const complianceSubAgent = {
    name: 'The Compliance',
    purpose: 'Policy compliance monitoring, audit-trail synthesis, and violation triage',
} as const

export const qualitySubAgent = {
    name: 'The Quality',
    purpose: 'Data-quality drift detection, lineage attestation, and fit-for-purpose scoring',
} as const

export const kpiSubAgent = {
    name: 'The KPI',
    purpose: 'Governance KPI aggregation, threshold breach detection, and trend forecasting',
} as const

export const governanceSubAgents = [complianceSubAgent, qualitySubAgent, kpiSubAgent] as const
