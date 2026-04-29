import { StakeholderType, IStakeholderConfig } from "./types";

export const STAKEHOLDER_CONFIGS: Record<StakeholderType, IStakeholderConfig> = {
    general: {
        type: 'general',
        label: 'General',
        objectiveTitle: '',
        objectiveSubtitle: '',
        primaryGoal: 'Broad Evidence Discovery & Study Framing',
        capabilityHighlights: [
            'Cross-functional objective framing',
            'Balanced endpoint and feasibility planning',
            'Rapid hypothesis generation for next-step focus'
        ],
        primaryAgents: ['Scribe', 'Analyst'],
        complianceLevel: 'Standard',
        color: 'slate-600'
    },
    regulator: {
        type: 'regulator',
        label: 'Regulator',
        objectiveTitle: '',
        objectiveSubtitle: '',
        primaryGoal: 'Scientific Rigor & Bias Mitigation',
        capabilityHighlights: [
            'Target Trial Emulation (TTE) Blueprints',
            'Automated Double Programming Loops',
            'Prespecification & Audit Firewalls'
        ],
        primaryAgents: ['Designer', 'Supervisor'],
        complianceLevel: 'Strict',
        color: 'indigo-600'
    },
    payer: {
        type: 'payer',
        label: 'Payer',
        objectiveTitle: '',
        objectiveSubtitle: '',
        primaryGoal: 'Comparative Effectiveness & ROI',
        capabilityHighlights: [
            'Budget Impact Modeling (BIM)',
            'HCRU & Cost-Offset Metrics',
            'Comparative Effectiveness (CER)'
        ],
        primaryAgents: ['Analyst', 'KPI'],
        complianceLevel: 'Standard',
        color: 'emerald-600'
    },
    hcp: {
        type: 'hcp',
        label: 'HCP',
        objectiveTitle: '',
        objectiveSubtitle: '',
        primaryGoal: 'Routine Efficacy & Patient Outcomes',
        capabilityHighlights: [
            'Patient-Reported Outcomes (PROs)',
            'Diverse Population Generalizability',
            'Long-term Safety & Tolerability'
        ],
        primaryAgents: ['Scribe', 'Analyst'],
        complianceLevel: 'Clinical',
        color: 'violet-600'
    },
    guideline: {
        type: 'guideline',
        label: 'Guideline',
        objectiveTitle: '',
        objectiveSubtitle: '',
        primaryGoal: 'Clinical Consensus & Practice Standardization',
        capabilityHighlights: [
            'Systematic Review & Meta-Synthesis',
            'Evidence Quality Grading (GRADE)',
            'Standard of Care Gap Analysis'
        ],
        primaryAgents: ['Designer', 'Analyst'],
        complianceLevel: 'Standard',
        color: 'amber-600'
    }
};
