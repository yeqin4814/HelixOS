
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
    {
        id: 'recruitment-simulator',
        title: 'Recruitment Simulator',
        description: 'Predict patient enrollment rates based on inclusion/exclusion criteria and geography.',
        functionalZone: 'Clinical Development',
        isCertified: true,
        icon: 'Users',
        parameters: [
            {
                id: 'geography',
                label: 'Geography',
                type: 'select',
                options: [
                    { label: 'Global', value: 'global' },
                    { label: 'North America', value: 'na' },
                    { label: 'EU5', value: 'eu5' },
                    { label: 'APAC', value: 'apac' }
                ],
                defaultValue: 'global'
            },
            {
                id: 'therapeutic-area',
                label: 'Therapeutic Area',
                type: 'select',
                options: [
                    { label: 'Oncology', value: 'oncology' },
                    { label: 'Cardiovascular', value: 'cv' },
                    { label: 'Rare Disease', value: 'rare' }
                ],
                defaultValue: 'oncology'
            }
        ]
    },
    {
        id: 'patient-journey-mapper',
        title: 'Patient Journey Mapper',
        description: 'Visualize Line of Therapy (LoT) transitions and drop-off reasons.',
        functionalZone: 'Medical Affairs',
        isCertified: true,
        icon: 'Map',
        parameters: [
            {
                id: 'indication',
                label: 'Indication',
                type: 'select',
                options: [
                    { label: '1L NSCLC', value: 'nsclc' },
                    { label: '2L Multiple Myeloma', value: 'mm' }
                ],
                defaultValue: 'nsclc'
            },
            {
                id: 'time-horizon',
                label: 'Time Horizon',
                type: 'select',
                options: [
                    { label: '12 Months', value: '12m' },
                    { label: '24 Months', value: '24m' },
                    { label: '5 Years', value: '5y' }
                ],
                defaultValue: '24m'
            }
        ]
    },
    {
        id: 'value-dossier-gen',
        title: 'Value Dossier Generator',
        description: 'Calculate ICER proxies and cost-effectiveness based on RWE resource utilization.',
        functionalZone: 'Market Access',
        isCertified: true,
        icon: 'FileText',
        parameters: [
            {
                id: 'comparator',
                label: 'Comparator Drug',
                type: 'select',
                options: [
                    { label: 'Standard of Care', value: 'soc' },
                    { label: 'Competitor A', value: 'comp-a' },
                    { label: 'Competitor B', value: 'comp-b' }
                ],
                defaultValue: 'soc'
            }
        ]
    },
    {
        id: 'switch-source-analyzer',
        title: 'Switch-Source Analyzer',
        description: 'Analyze patient inflow/outflow from competitor brands.',
        functionalZone: 'Commercial Insights',
        isCertified: true,
        icon: 'ArrowLeftRight',
        parameters: [
            {
                id: 'brand',
                label: 'Target Brand',
                type: 'select',
                options: [
                    { label: 'Brand X (Helix)', value: 'brand-x' },
                    { label: 'Brand Y', value: 'brand-y' }
                ],
                defaultValue: 'brand-x'
            },
            {
                id: 'lookback',
                label: 'Lookback Period',
                type: 'select',
                options: [
                    { label: '3 Months', value: '3m' },
                    { label: '6 Months', value: '6m' },
                    { label: '12 Months', value: '12m' }
                ],
                defaultValue: '6m'
            }
        ]
    }
];
