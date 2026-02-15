
export type ResultStatus = 'active' | 'review' | 'completed';

export interface InsightMetric {
    label: string;
    value: string;
    trend?: 'up' | 'down' | 'stable';
}

export interface InsightResult {
    id: string;
    stencilId: string;
    title: string;
    status: ResultStatus;
    headline: string;
    summary: string;
    metrics: InsightMetric[];
    nextActions: string[];
    updatedAt: string;
}

export const MOCK_RESULTS: InsightResult[] = [
    {
        id: 'res-1',
        stencilId: 'switch-source-analyzer',
        title: 'Q4 Lung Cancer Market Share',
        status: 'active',
        headline: 'Helix Share up 2.4% in NSCLC 2L+',
        summary: 'Inflow mainly driven by Competitor X switchers in Germany and France following the recent safety update.',
        metrics: [
            { label: 'Market Share', value: '18.2%', trend: 'up' },
            { label: 'Switch Rate', value: '4.1%', trend: 'up' },
            { label: 'Germany Vol', value: '€2.1M', trend: 'stable' }
        ],
        nextActions: [
            'Update Commercial Briefing for EU5',
            'Trigger Sales Force alert in high-switch regions'
        ],
        updatedAt: '2 hours ago'
    },
    {
        id: 'res-2',
        stencilId: 'patient-journey-mapper',
        title: 'Multiple Myeloma 2L Pathways',
        status: 'review',
        headline: '40% Drop-off Observed at 18 Months',
        summary: 'Significant patient attrition detected between 1L and 2L due to lack of standard-of-care follow-up in non-academic centers.',
        metrics: [
            { label: 'Retention', value: '62%', trend: 'down' },
            { label: 'Mean LoT1', value: '14.2m', trend: 'stable' }
        ],
        nextActions: [
            'Review Medical Education plan for community centers',
            'Validate vs. claims data for 2025 cohorts'
        ],
        updatedAt: '1 day ago'
    }
];
