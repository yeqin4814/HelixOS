import { InsightResult } from "@/lib/data/insights-results";
export declare function getInsightsResultsFromDB(): Promise<InsightResult[]>;
export declare function saveInsightResultToDB(result: Partial<InsightResult> & {
    stencilId: string;
}): Promise<InsightResult>;
//# sourceMappingURL=insights-db.d.ts.map