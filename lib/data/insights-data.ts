
export type FunctionalZone = 'Clinical Development' | 'Medical Affairs' | 'Market Access' | 'Commercial Insights' | 'MedTech R&D' | 'MedTech Commercial';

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
        id: 'trial-feasibility-design',
        title: 'Trial Feasibility & Site Selection Locator',
        description: 'Analyzes raw EHR and claims data to identify geographic clusters of target patients to optimize trial site rollout speeds.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'MapPin',
        parameters: [
            { id: 'geography', label: 'Geography', type: 'select', options: [{ label: 'Global', value: 'global' }, { label: 'North America', value: 'na' }, { label: 'EU5', value: 'eu5' }], defaultValue: 'na' },
            { id: 'cohort-filters', label: 'Cohort Filters', type: 'text', defaultValue: 'Advanced NSCLC, No prior IO therapies' }
        ]
    },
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
    {
        id: 'protocol-auto-generator',
        title: 'GenAI Protocol Validator',
        description: 'NLP scan of draft protocols against regulatory guidelines to flag missing endpoints or inconsistencies.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'FileCheck',
        parameters: [
            { id: 'regulatory-body', label: 'Target Authority', type: 'select', options: [{ label: 'FDA', value: 'fda' }, { label: 'EMA', value: 'ema' }], defaultValue: 'fda' }
        ]
    },
    {
        id: 'ae-signal-prediction',
        title: 'Early AE Signal Predictor',
        description: 'Ingests live EDC data to statistically predict Adverse Event clusters before formal thresholds trigger.',
        functionalZone: 'Clinical Development',
        isCertified: false,
        icon: 'ActivitySquare',
        parameters: [
            { id: 'sensitivity-index', label: 'Model Sensitivity', type: 'range', defaultValue: 80 }
        ]
    },
    {
        id: 'ptrs-predictor',
        title: 'PTRS Predictor',
        description: 'Computes probability of Technical & Regulatory success based on historical FDA metrics and structural molecule risks.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'Stethoscope',
        parameters: [
            { id: 'molecule-class', label: 'Molecule Class', type: 'select', options: [{ label: 'Small Molecule', value: 'small' }, { label: 'Biologic', value: 'biologic' }], defaultValue: 'biologic' },
            { id: 'study-phase', label: 'Study Phase', type: 'select', options: [{ label: 'Phase II', value: 'p2' }, { label: 'Phase III', value: 'p3' }], defaultValue: 'p3' }
        ]
    },
    {
        id: 'dynamic-enrollment-forecaster',
        title: 'Dynamic Enrollment Forecaster',
        description: 'Utilizes Second Order Recruitment Models (SORM) and ML to non-linearly project trial delays and flag at-risk sites.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'TrendingUp',
        parameters: [
            { id: 'target-volume', label: 'Target Enrollment Volume', type: 'range', defaultValue: 500 },
            { id: 'competition-factor', label: 'Trial Competition Density', type: 'select', options: [{ label: 'High', value: 'high' }, { label: 'Medium', value: 'med' }, { label: 'Low', value: 'low' }], defaultValue: 'high' }
        ]
    },
    {
        id: 'protocol-site-burden',
        title: 'Protocol Site Burden Quantifier',
        description: 'Parses draft clinical protocols to estimate staff hours and procedure complexities, highlighting risk of site dropout.',
        functionalZone: 'Clinical Development',
        isCertified: false,
        icon: 'ClipboardList',
        parameters: [
            { id: 'decentralization', label: 'Decentralization Focus', type: 'select', options: [{ label: 'Traditional (Site Heavy)', value: 'trad' }, { label: 'Hybrid', value: 'hybrid' }], defaultValue: 'hybrid' }
        ]
    },

    // Medical Affairs
    {
        id: 'kol-patient-sentiment',
        title: 'KOL & Patient Sentiment Parser',
        description: 'Distills qualitative chatter (forums, social listening) to discover quality-of-life insights and tolerability issues outside formal endpoints.',
        functionalZone: 'Medical Affairs',
        isCertified: false,
        icon: 'MessageSquare',
        parameters: [
            { id: 'data-source', label: 'Qualitative Source', type: 'select', options: [{ label: 'Physician Forums (Sermo)', value: 'sermo' }, { label: 'Patient Advocacy Groups', value: 'patients' }], defaultValue: 'patients' },
            { id: 'keyword', label: 'Target Therapy/Keyword', type: 'text', defaultValue: 'Competitor X Tolerability' }
        ]
    },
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
    {
        id: 'kol-impact-matrix',
        title: 'KOL Execution vs. Impact Matrix',
        description: 'Correlates MSL engagement volume against real qualitative shifts (guideline updates, IIS proposals) rather than relying on vanity visit metrics.',
        functionalZone: 'Medical Affairs',
        isCertified: true,
        icon: 'Activity',
        parameters: [
            { id: 'engagement-lookback', label: 'Engagement Lookback', type: 'select', options: [{ label: 'Q1-Q2', value: 'q1q2' }, { label: 'Rolling 12M', value: '12m' }], defaultValue: '12m' }
        ]
    },
    {
        id: 'ad-board-clustering',
        title: 'Advisory Board Insight Synthesizer',
        description: 'Auto-transcribes and clusters complex advisory board transcripts into strategic action items using GenAI.',
        functionalZone: 'Medical Affairs',
        isCertified: true,
        icon: 'MessagesSquare',
        parameters: [
            { id: 'extraction-focus', label: 'Primary Focus', type: 'select', options: [{ label: 'Objections/Resistance', value: 'objections' }, { label: 'Unmet Needs', value: 'unmet' }], defaultValue: 'objections' }
        ]
    },
    {
        id: 'congress-summarizer',
        title: 'Congress & Literature Auto-Analyzer',
        description: 'Expedites mapping of thousands of scientific publications/posters to detect paradigm shifts instantly.',
        functionalZone: 'Medical Affairs',
        isCertified: true,
        icon: 'Library',
        parameters: [
            { id: 'congress-filter', label: 'Target Congress', type: 'select', options: [{ label: 'ASCO 2026', value: 'asco26' }, { label: 'ESMO 2025', value: 'esmo25' }], defaultValue: 'asco26' }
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
        id: 'commercial-launch-trajectory',
        title: 'Competitor Launch Trajectory & Elasticity',
        description: 'Analyzes competitor launch curves, pricing elasticity, and early off-label usage patterns to inform market positioning.',
        functionalZone: 'Commercial Insights',
        isCertified: true,
        icon: 'TrendingUp',
        parameters: [
            { id: 'competitor', label: 'Competitor Target', type: 'select', options: [{ label: 'Competitor X', value: 'comp-x' }, { label: 'Class Overall', value: 'class' }], defaultValue: 'comp-x' },
            { id: 'lookback', label: 'Lookback Period', type: 'select', options: [{ label: '3 Months', value: '3m' }, { label: '6 Months', value: '6m' }, { label: 'Post-Launch', value: 'launch' }], defaultValue: 'launch' }
        ]
    },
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
    },

    // MedTech R&D
    {
        id: 'medtech-r&d-usability',
        title: 'Iterative R&D Usability Analysis',
        description: 'Analyzes user feedback from preclinical trials and simulator sessions to identify device usability ergonomic flaws early in the R&D cycle.',
        functionalZone: 'MedTech R&D',
        isCertified: true,
        icon: 'Fingerprint',
        parameters: [
            { id: 'device-id', label: 'Device Blueprint ID', type: 'text', defaultValue: 'DEV-982-S' },
            { id: 'iteration', label: 'Iteration Phase', type: 'select', options: [{ label: 'Pre-clinical Sim', value: 'sim' }, { label: 'Beta Prototype', value: 'beta' }], defaultValue: 'sim' }
        ]
    },

    // MedTech Commercial
    {
        id: 'hospital-value-analysis',
        title: 'Hospital Value Analysis (VAC) Simulator',
        description: 'Simulates the clinical and economic impact of a new medical device on a hospital-specific budget to expedite Value Analysis Committee (VAC) approvals.',
        functionalZone: 'MedTech Commercial',
        isCertified: true,
        icon: 'Building2',
        parameters: [
            { id: 'hospital-id', label: 'Target Hospital ID', type: 'text', defaultValue: 'HOSP-202' },
            { id: 'procedure-type', label: 'Procedure Focus', type: 'select', options: [{ label: 'TAVR', value: 'tavr' }, { label: 'Robotic Spinal', value: 'robot' }], defaultValue: 'tavr' }
        ]
    },
    {
        id: 'predictive-maintenance',
        title: 'Predictive Maintenance & Asset Lifecycle',
        description: 'Utilizes IoT sensor logs from installed capital equipment to predict hardware failure and downtime before it impacts surgical throughput.',
        functionalZone: 'MedTech Commercial',
        isCertified: true,
        icon: 'Wrench',
        parameters: [
            { id: 'equipment-class', label: 'Equipment Class', type: 'select', options: [{ label: 'Imaging (MRI/CT)', value: 'imaging' }, { label: 'Surgical Robotics', value: 'robot' }], defaultValue: 'robot' }
        ]
    }
];
