import { ModelMessage as CoreMessage } from "ai";
export type QualityAgentState = {
    messages: CoreMessage[];
    status: "idle" | "working" | "awaiting_input";
};
export type ProcessGap = {
    id: string;
    name: string;
    description: string;
    severity: "Critical" | "High" | "Medium" | "Low";
    impact: string;
};
export type QualityKPIs = {
    avgScore: number;
    criticalIssuesCount: number;
    rulesMonitored: number;
    assetsCovered: number;
};
export declare const qualityTools: {
    getQualityKPIs: import("ai").Tool<Record<string, never>, QualityKPIs>;
    getTopIssues: import("ai").Tool<Record<string, never>, {
        id: string;
        description: string;
        criticality: string;
        addressedBy: string;
        owner: string;
        impact: string;
    }[]>;
    getProcessGaps: import("ai").Tool<Record<string, never>, ProcessGap[]>;
    triggerQualityCheck: import("ai").Tool<{
        ruleName: string;
        assetId?: string | undefined;
    }, {
        success: boolean;
        message: string;
    }>;
    getMonitoringStatus: import("ai").Tool<Record<string, never>, ({
        agent: string;
        status: string;
        lastCheck: string;
        task?: undefined;
    } | {
        agent: string;
        status: string;
        task: string;
        lastCheck?: undefined;
    })[]>;
};
export declare function generateQualityResponse(input: string | CoreMessage[], threadId?: string): Promise<{
    text: any;
    state: any;
} | {
    text: string;
    state?: undefined;
}>;
//# sourceMappingURL=quality-agent.d.ts.map