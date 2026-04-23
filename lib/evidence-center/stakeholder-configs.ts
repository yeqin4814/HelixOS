import { StakeholderType, IStakeholderConfig } from "./types";

export const STAKEHOLDER_CONFIGS: Record<StakeholderType, IStakeholderConfig> = {
    general: {
        type: 'general',
        label: 'General',
        objectiveTitle: 'General Research Workbench',
        objectiveSubtitle: 'Balanced evidence exploration across regulatory, payer, and clinical priorities.',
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
        objectiveTitle: 'Regulatory-Grade Design',
        objectiveSubtitle: 'Calibrate your study for FDA/EMA submission standards.',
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
        objectiveTitle: 'Value & Access Optimization',
        objectiveSubtitle: 'Generate evidence for formulary and reimbursement negotiations.',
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
        objectiveTitle: 'Clinical Insight & Utility',
        objectiveSubtitle: 'Provide actionable data for shared clinical decision-making.',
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
        objectiveTitle: 'Standard of Care Evolution',
        objectiveSubtitle: 'Evidence generation for medical guidelines and consensus statements.',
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
