/**
 * Governance Platform Orchestrator
 *
 * Surfaces the Governance lane on Fleet Overwatch alongside Quality, KPI, and
 * Policy. The runtime execution is handled by the LangGraph-backed
 * orchestrator in `lib/agents/governance/governance-orchestrator.ts` (used by
 * the Command Center /api/command-center/governance route). This file exists
 * to register a fleet-visible facade with sub-agent topology.
 */

import { governanceSubAgents } from './sub-agents'

export const governancePlatformOrchestrator: any = {
    name: 'Governance Agent',
    purpose: 'Orchestrates compliance, quality, and KPI specialists to deliver governance posture and recommended actions',
    version: '1.0.0',
    getSubAgents: () => [...governanceSubAgents],
    generateText: async (_message: string) => {
        return {
            text: 'Governance Agent runtime execution is routed through the Command Center governance endpoint (/api/command-center/governance).',
        }
    },
}
