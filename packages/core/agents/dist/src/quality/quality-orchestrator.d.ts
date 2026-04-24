export declare const qualityPlatformOrchestrator: {
    name: string;
    purpose: string;
    version: string;
    getSubAgents: () => (import("..").SemanticSubAgent | {
        name: string;
        purpose: string;
        generateText: (message: string, options?: {
            skipSummary?: boolean;
        }) => Promise<{
            text: string | undefined;
            state: {
                context: string;
                rulesProcessed: number;
                violations: string[];
                score: number;
                summary?: string | undefined;
            };
        }>;
    } | {
        name: string;
        purpose: string;
        execute: (tableName: string, options?: {
            skipSummary?: boolean;
        }) => Promise<{
            tableName: string;
            checks: {
                freshness?: {
                    tableName: string;
                    lastUpdated: string;
                    hoursSinceUpdate: number;
                    isStale: boolean;
                    severity: "ok" | "critical" | "warning";
                } | undefined;
                volume?: {
                    tableName: string;
                    currentRowCount: number;
                    expectedRowCount: number;
                    deviationPercent: number;
                    isAnomaly: boolean;
                    trend: "stable" | "increasing" | "decreasing";
                } | undefined;
                schema?: {
                    tableName: string;
                    hasChanges: boolean;
                    addedColumns: string[];
                    droppedColumns: string[];
                    typeChanges: {
                        column: string;
                        fromType: string;
                        toType: string;
                    }[];
                    riskLevel: "high" | "low" | "medium" | "none";
                } | undefined;
            };
            status: "failed" | "initializing" | "processing" | "complete";
            errors: string[];
            summary?: string | undefined;
        }>;
    } | {
        name: string;
        purpose: string;
        generateText: (message: string) => Promise<{
            text: string | undefined;
            state: {
                subject: string;
                findings: string[];
                confidence: number;
                recommendation?: string | undefined;
                summary?: string | undefined;
            };
        }>;
    })[];
    generateText: (message: string, options?: {
        threadId?: string;
    }) => Promise<any>;
};
//# sourceMappingURL=quality-orchestrator.d.ts.map