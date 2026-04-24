export declare const accessPlatformOrchestrator: {
    name: string;
    purpose: string;
    version: string;
    getSubAgents: () => import("..").SemanticSubAgent[];
    generateText: (message: string, options?: {
        threadId?: string;
    }) => Promise<any>;
};
//# sourceMappingURL=access-orchestrator.d.ts.map