export interface InsightMetric {
    label: string;
    value: string;
    trend: 'up' | 'down' | 'stable';
    change?: string;
}
export interface InsightResult {
    id: string;
    stencilId: string;
    title: string;
    headline: string;
    summary: string;
    status: 'active' | 'review' | 'archived' | 'completed';
    updatedAt: string;
    domain: string;
    confidence: number;
    metrics: InsightMetric[];
    impact: 'High' | 'Medium' | 'Low';
    nextActions: string[];
}
export declare const MOCK_RESULTS: InsightResult[];
//# sourceMappingURL=insights-results.d.ts.map