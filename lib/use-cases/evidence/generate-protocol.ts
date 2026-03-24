import { IEvidencePort, EvidenceAsset } from "../../domain/ports/evidence-port";

/**
 * Generate Protocol Use-Case (Hexagonal Architecture)
 *
 * Orchestrates the creation of clinical study protocols using
 * agentic specialists. Ensures domain logic is isolated from
 * specific LLM implementations.
 */
export class GenerateProtocolUseCase {
  constructor(private evidencePort: IEvidencePort) {}

  /**
   * Generates a protocol based on user intent and domain context.
   */
  async execute(params: {
    intent: string;
    domain: string;
    author: string;
  }): Promise<EvidenceAsset> {
    if (!params.intent) throw new Error("Protocol intent is required");

    try {
      const protocol = await this.evidencePort.generateProtocol(params);

      // Post-generation business rules (e.g. initial status checks)
      if (protocol.status !== 'InDraft') {
        console.warn(`Unexpected initial status: ${protocol.status}`);
      }

      return protocol;
    } catch (e) {
      console.error("Evidence protocol generation failed:", e);
      throw e;
    }
  }
}
