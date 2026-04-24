export declare const kpiPlatformOrchestrator: {
    name: string;
    purpose: string;
    version: string;
    getSubAgents: () => import("..").SemanticSubAgent[];
    generateText: (message: string, options?: {
        threadId?: string;
    }) => Promise<any>;
};
//# sourceMappingURL=kpi-orchestrator.d.ts.map