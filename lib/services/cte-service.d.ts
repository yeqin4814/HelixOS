import { TTEAnalysisResult } from "../domain/semantic-types";
/**
 * Clinical Trial Emulation (CTE) Service
 *
 * Provides functional Target Trial Emulation logic by executing
 * parameterized SQL queries against clinical data models.
 */
export declare class CTEService {
    /**
     * Executes a TTE Emulation based on a blueprint.
     */
    runEmulation(blueprintId: string, sourceId: string): Promise<TTEAnalysisResult>;
    private getBlueprint;
    private generateKMData;
}
export declare const cteService: CTEService;
//# sourceMappingURL=cte-service.d.ts.map