
export type FunctionalZone = 'Clinical Development' | 'Medical Affairs' | 'Market Access' | 'Commercial Insights';

export interface StencilParameter {
    id: string;
    label: string;
    type: 'select' | 'range' | 'text' | 'boolean';
    options?: { label: string; value: string }[];
    defaultValue: string | number | boolean;
}

export interface Stencil {
    id: string;
    title: string;
    description: string;
    functionalZone: FunctionalZone;
    isCertified: boolean;
    parameters: StencilParameter[];
    icon: string; // Lucide icon name
}

export const MOCK_STENCILS: Stencil[] = [
    // Clinical Development
    {
        id: 'synthetic-control-arm',
        title: 'Synthetic Control Arm Estimator',
        description: 'Creates an external comparator group using historical RWD to augment or replace a placebo arm.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'Users',
        parameters: [
            { id: 'disease-model', label: 'Disease Model', type: 'select', options: [{ label: 'Oncology', value: 'oncology' }, { label: 'Rare Disease', value: 'rare' }], defaultValue: 'rare' },
            { id: 'matching-algorithm', label: 'Matching Logic', type: 'select', options: [{ label: 'Propensity Score', value: 'psm' }, { label: 'Exact Scan', value: 'exact' }], defaultValue: 'psm' }
        ]
    },
    {
        id: 'cohort-feasibility',
        title: 'Cohort Feasibility & Recruitment Heatmap',
        description: 'Identifies optimal trial sites by mapping geographic clusters of eligible patients.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'Map',
        parameters: [
            { id: 'geography', label: 'Geography', type: 'select', options: [{ label: 'Global', value: 'global' }, { label: 'North America', value: 'na' }, { label: 'EU5', value: 'eu5' }], defaultValue: 'global' },
            { id: 'icd10', label: 'ICD-10 Target', type: 'text', defaultValue: 'C34.90' }
        ]
    },
    {
        id: 'disease-progression',
        title: 'Disease Progression Trajectory',
        description: 'Models the natural history of a condition, predicting time-to-next-event.',
        functionalZone: 'Clinical Development',
        isCertified: false,
        icon: 'TrendingUp',
        parameters: [
            { id: 'time-horizon', label: 'Prediction Horizon', type: 'range', defaultValue: 5 }
        ]
    },

    // Medical Affairs
    {
        id: 'unmet-need-analyzer',
        title: 'Unmet Need / Treatment Gap Analyzer',
        description: 'Identifies subgroups of patients failing standard-of-care in the real world.',
        functionalZone: 'Medical Affairs',
        isCertified: true,
        icon: 'Activity',
        parameters: [
            { id: 'indication', label: 'Indication', type: 'select', options: [{ label: '1L NSCLC', value: 'nsclc' }, { label: '2L MM', value: 'mm' }], defaultValue: 'nsclc' }
        ]
    },
    {
        id: 'longitudinal-safety',
        title: 'Longitudinal Safety Signal Detector',
        description: 'Continuously monitors post-launch RWD for rare adverse events.',
        functionalZone: 'Medical Affairs',
        isCertified: true,
        icon: 'ShieldAlert',
        parameters: [
            { id: 'sensitivity', label: 'Signal Sensitivity', type: 'range', defaultValue: 80 }
        ]
    },
    {
        id: 'kol-pathway-mapper',
        title: 'KOL / HCP Treatment Pathway Mapping',
        description: 'Analyzes how different Key Opinion Leaders diverge in their treatment pathways.',
        functionalZone: 'Medical Affairs',
        isCertified: false,
        icon: 'Network',
        parameters: [
            { id: 'hcp-tier', label: 'HCP Tier', type: 'select', options: [{ label: 'Tier 1 (National)', value: 't1' }, { label: 'Tier 2 (Regional)', value: 't2' }], defaultValue: 't1' }
        ]
    },

    // Market Access
    {
        id: 'comparative-effectiveness',
        title: 'Comparative Effectiveness Analyzer',
        description: 'Evaluates the real-world performance of a new drug against existing standards to justify pricing.',
        functionalZone: 'Market Access',
        isCertified: true,
        icon: 'Scale',
        parameters: [
            { id: 'comparator', label: 'Comparator Drug', type: 'select', options: [{ label: 'Standard of Care', value: 'soc' }, { label: 'Competitor A', value: 'comp-a' }], defaultValue: 'soc' }
        ]
    },
    {
        id: 'budget-impact',
        title: 'Budget Impact Simulator',
        description: 'Forecasts the financial impact on a payer adopting a new therapy based on RWD.',
        functionalZone: 'Market Access',
        isCertified: true,
        icon: 'Calculator',
        parameters: [
            { id: 'market-share', label: 'Target Market Share (%)', type: 'range', defaultValue: 15 }
        ]
    },
    {
        id: 'vbc-tracker',
        title: 'Value-Based Contracting Tracker',
        description: 'Monitors clinical outcomes defined in outcome-based pricing agreements.',
        functionalZone: 'Market Access',
        isCertified: false,
        icon: 'FileText',
        parameters: [
            { id: 'contract-type', label: 'Contract Type', type: 'select', options: [{ label: 'Risk-Share', value: 'risk' }, { label: 'Subscription', value: 'sub' }], defaultValue: 'risk' }
        ]
    },

    // Commercial Insights
    {
        id: 'patient-journey-dropoff',
        title: 'Patient Journey Drop-off Analyzer',
        description: 'Maps the patient flow from symptom to diagnosis to Rx, identifying abandonment rates.',
        functionalZone: 'Commercial Insights',
        isCertified: true,
        icon: 'Filter',
        parameters: [
            { id: 'funnel-stage', label: 'Focus Stage', type: 'select', options: [{ label: 'Diagnosis to Rx', value: 'dx-rx' }, { label: 'Rx to Fill', value: 'rx-fill' }], defaultValue: 'dx-rx' }
        ]
    },
    {
        id: 'hcp-trigger-profiler',
        title: 'HCP Trigger Event Profiler',
        description: 'Identifies physicians currently treating newly diagnosed patients for targeted sales outreach.',
        functionalZone: 'Commercial Insights',
        isCertified: true,
        icon: 'Target',
        parameters: [
            { id: 'trigger-definition', label: 'Trigger Event', type: 'select', options: [{ label: 'New Diagnosis', value: 'new-dx' }, { label: 'Therapy Failure', value: 'fail' }], defaultValue: 'new-dx' }
        ]
    },
    {
        id: 'share-and-source',
        title: 'Market Share & Source of Business',
        description: 'Deconstructs whether brand growth comes from new patients or competitor switches.',
        functionalZone: 'Commercial Insights',
        isCertified: true,
        icon: 'PieChart',
        parameters: [
            { id: 'lookback', label: 'Lookback Period', type: 'select', options: [{ label: '3 Months', value: '3m' }, { label: '6 Months', value: '6m' }, { label: '12 Months', value: '12m' }], defaultValue: '6m' }
        ]
    }
];
