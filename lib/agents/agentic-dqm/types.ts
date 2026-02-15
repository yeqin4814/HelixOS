export interface AgenticDQMRequest {
    type: 'INGESTION' | 'FIT_CHECK' | 'CHAT';
    payload: any;
}

export interface AssessmentResult {
    datasetId: string;
    datasetName: string;
    fitScore: number;
    verdict: 'FIT' | 'CONDITIONAL' | 'UNFIT';
    dimensionScores: {
        timeliness: number;
        completeness: number;
        bias: number;
        granularity: number;
    };
    reasoning: string[];
    risks: string[];
}

export interface AgenticDQMResponse {
    agent: 'Sentinel' | 'Semantic' | 'Auditor' | 'Broker';
    result: any;
    timestamp: string;
}
