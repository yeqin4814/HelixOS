import {
    IModelAuditorPort,
    ComplianceAuditResult,
    TrustReportResult,
} from "@/lib/domain/ports/model-auditor-port";
import { AIModelProps } from "@/lib/domain/entities/ai-model";
import { auditModelCompliance } from "@/packages/core/agents/src/model-auditor";
import { generateTrustReport } from "@/packages/core/agents/src/trust-broker";

/**
 * AgentModelAuditorAdapter
 *
 * Hexagonal Adapter: Implements IModelAuditorPort by delegating
 * to the existing agent functions (model-auditor.ts, trust-broker.ts).
 *
 * This adapter bridges the domain port interface with the current
 * agent implementations, keeping both sides cleanly decoupled.
 */
export class AgentModelAuditorAdapter implements IModelAuditorPort {
    async auditCompliance(model: AIModelProps): Promise<ComplianceAuditResult> {
        return auditModelCompliance(model);
    }

    async generateTrustReport(models: AIModelProps[]): Promise<TrustReportResult> {
        const result = await generateTrustReport(models);
        // The trust-broker returns TrustReport from agent types —
        // which now matches the domain port's TrustReportResult shape.
        return result as unknown as TrustReportResult;
    }
}
