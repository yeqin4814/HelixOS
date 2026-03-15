import React from 'react';

export interface Gap {
    title: string;
    severity: "High" | "Med" | "Low";
    domain: string;
    impact: string;
}

const MOCK_GAPS: Gap[] = [
    { title: "Missing PD-L1 Status", severity: "High", domain: "Oncology", impact: "Causal confounding in NSCLC population." },
    { title: "Sample Attrition: Taiwan Regional", severity: "Med", domain: "Demographics", impact: "Reduced power for sub-national analysis." },
    { title: "Missing Comorbidity Baseline", severity: "High", domain: "Clinical", impact: "Prevents PSM balance on cardiovascular risk." }
];

export function useEvidenceGaps() {
    const [isRemediating, setIsRemediating] = React.useState(false);
    const [remediated, setRemediated] = React.useState(false);
    const [gaps, setGaps] = React.useState<Gap[]>(MOCK_GAPS);

    const remediate = async () => {
        setIsRemediating(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsRemediating(false);
        setRemediated(true);
    };

    return {
        gaps,
        isRemediating,
        remediated,
        remediate
    };
}
