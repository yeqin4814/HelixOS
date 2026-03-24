import { IModelAuditorPort, TrustReportResult } from "../domain/ports/model-auditor-port";
import { AIModelEntity, AIModelProps } from "../domain/entities/ai-model";

/**
 * GenerateTrustReportUseCase
 *
 * Orchestrates executive trust report generation across a portfolio
 * of AI models. Applies domain-level filtering and enrichment
 * before delegating to the auditor port.
 */
export class GenerateTrustReportUseCase {
    constructor(private auditor: IModelAuditorPort) {}

    async execute(modelPropsList: AIModelProps[]): Promise<TrustReportResult> {
        // 1. Hydrate entities for domain-level inspection
        const entities = modelPropsList.map(AIModelEntity.fromProps);

        // 2. Log portfolio-level insights
        const productionCount = entities.filter((e) => e.status === "Production").length;
        const driftingCount = entities.filter((e) => e.isDrifting()).length;
        const nonCompliantCount = entities.filter((e) => !e.isCompliant()).length;

        console.log(
            `[USE CASE] Trust report: ${entities.length} models, ${productionCount} production, ${driftingCount} drifting, ${nonCompliantCount} non-compliant.`
        );

        // 3. Delegate to port
        const report = await this.auditor.generateTrustReport(modelPropsList);

        return report;
    }
}
