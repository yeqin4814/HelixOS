import { IPartnershipPort, PartnershipActionInput } from "../domain/ports/partnership-port";

/**
 * Evaluate Partnership Use-Case (Hexagonal Architecture)
 *
 * Orchestrates the business logic for analyzing, remediating, or
 * performing outreach for a data vendor partnership.
 *
 * Implements the Thin Controller pattern (Finding F2) by moving
 * agentic intent mapping and orchestrator calls out of the UI/Action layer.
 */
export class EvaluatePartnershipUseCase {
  constructor(private partnershipPort: IPartnershipPort) {}

  /**
   * Executes a targeted partnership action by mapping business intent
   * to orchestrator prompts via the port.
   */
  async execute(input: PartnershipActionInput) {
    if (!input.vendorId || !input.vendorName) {
      throw new Error("Missing required vendor identifiers");
    }

    try {
      const result = await this.partnershipPort.executeAction(input);

      return {
        success: true,
        message: result.message,
        state: result.results
      };
    } catch (e) {
      console.error("Partnership use-case execution failed:", e);
      throw e;
    }
  }
}
