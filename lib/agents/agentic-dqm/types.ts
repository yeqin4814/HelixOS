/**
 * Branded Types for Domain Concepts
 */
export type Score = number & { readonly __brand: unique symbol };
export type DatasetId = string & { readonly __brand: unique symbol };

export function toScore(n: number): Score {
    return Math.max(0, Math.min(100, n)) as Score;
}

export function toDatasetId(s: string): DatasetId {
    return s as DatasetId;
}

export type DQMRequestType = 'INGESTION' | 'FIT_CHECK' | 'CHAT';

export interface ChatPayload {
    message: string;
    context: {
        userRole: string;
        currentProject: string;
    };
}

export interface FitCheckPayload {
    datasetId: DatasetId;
    stage: string;
}

export type AgenticDQMRequest =
    | { type: 'CHAT'; payload: ChatPayload }
    | { type: 'FIT_CHECK'; payload: FitCheckPayload }
    | { type: 'INGESTION'; payload: any }; // Ingestion payload remains flexible for now

export interface AssessmentResult {
    datasetId: DatasetId;
    datasetName: string;
    fitScore: Score;
    verdict: 'FIT' | 'CONDITIONAL' | 'UNFIT';
    dimensionScores: {
        timeliness: Score;
        completeness: Score;
        bias: Score;
        granularity: Score;
    };
    reasoning: string[];
    risks: string[];
}

export type AgentName = 'Sentinel' | 'Semantic' | 'Auditor' | 'Broker';

export interface AgenticDQMResponse {
    agent: AgentName;
    result: any; // Result payload remains any to support polymorphic agent outputs
    timestamp: string;
}

export interface DQMAssessmentAsset {
    id: string;
    name: string;
    stage: string;
    rowCount: number;
    riskLevel: string;
}
