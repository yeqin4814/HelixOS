import { IPartnershipPort, PartnershipActionInput } from "../../domain/ports/partnership-port";
import { vendorPartnershipOrchestrator } from "@/packages/core/agents/src/partnerships/partnership-orchestrator";

/**
 * Agent Partnership Adapter (Hexagonal Architecture)
 *
 * Implements the IPartnershipPort for vendor-related operations
 * by wrapping the existing agentic orchestrator.
 *
 * This bridge ensures that domain logic remains decoupled from
 * underlying agent implementations. (Finding F1/F2)
 */
export class AgentPartnershipAdapter implements IPartnershipPort {
  /**
   * Executes a partnership action via the agentic orchestrator.
   * Maps business action types to targeted agent messages.
   */
  async executeAction(input: PartnershipActionInput) {
    let message = "";
    let mappedIntent = "unknown";

    // Mapping logic extracted from fat partnership-actions.ts (Finding F2)
    switch (input.actionType) {
        case "EVALUATE":
            mappedIntent = "score_capabilities";
            message = `Pull all recent telemetry for ${input.vendorName} and recalculate their Capability and Partnership Readiness scores using the Radar Framework. Identify any emerging Table Stakes quality flags.`;
            break;
        case "REMEDIATE":
            mappedIntent = "remediate_relationship";
            message = `The vendor ${input.vendorName} has triggered a critical SLA breach. Organize a joint-governance workshop to perform a Root Cause Analysis and structure a remediation plan.`;
            break;
        case "OUTREACH":
            mappedIntent = "outreach";
            message = `Identify the top 3 capability gaps for ${input.vendorName}. Generate a collaborative but firm outreach email from our Data Partnerships team asking for an alignment meeting to address these prior to contract renewal.`;
            break;
        case "SENTIMENT":
            mappedIntent = "sentiment_scan";
            message = `Scan recent internal strategic docs and meetings regarding ${input.vendorName}. Analyze their NLP sentiment towards this vendor to determine the internal 'Leadership Support' alignment score.`;
            break;
        default:
            throw new Error(`Unsupported action type: ${input.actionType}`);
    }

    try {
      const { text, state } = await vendorPartnershipOrchestrator.generateText(message, input.vendorId, mappedIntent);

      return {
        message: text ?? "",
        results: state.results
      };
    } catch (e) {
      console.error("Agent partnership execution failed:", e);
      throw e;
    }
  }

  /**
   * Stub realization for health metrics until integrated with persistence.
   */
  async getPartnershipHealth(vendorId: string) {
    return {
      score: 0.85,
      capabilityScore: 0.90,
      readinessScore: 0.80,
      status: 'Healthy' as const,
      flaggedRisks: []
    };
  }
}
