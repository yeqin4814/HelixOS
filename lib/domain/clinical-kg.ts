/**
 * Clinical Knowledge Graph (CKG) Abstractions
 * 
 * Specialized structures for anchoring the Agentic RWE Lifecycle.
 * Anchors Target Trial Emulation (TTE) and Fit-for-Purpose (FfP) frameworks.
 */

export interface ClinicalStudyAttributes {
    phase: 'I' | 'II' | 'III' | 'IV' | 'RWE' | 'Observational';
    therapeuticArea: string;
    indication: string;
    populationSize?: number;
    regulatoryStatus: 'Pre-Submission' | 'Under Review' | 'Marketed' | 'Internal';
    clinicalTrialsGovId?: string;
}

export interface TTEBlueprintConfiguration {
    indexDateCriteria: string; // e.g., "First diagnosis of C34.x"
    lookbackPeriodDays: number;
    followUpPeriodDays: number;
    exposureDefinition: string; // Drug exposure logic
    comparatorDefinition: string; // SOC or alternative
    outcomeDefinition: string; // Primary endpoint logic (e.g., OS, PFS)
}

export interface FfPScale {
    dimension: 'Relevance' | 'Provenance' | 'Completeness' | 'Timeliness' | 'Security';
    score: number; // 0-10
    observation: string;
}

export interface BiomarkerProfile {
    id: string;
    geneSymbol?: string;
    proteinName?: string;
    classification: 'Prognostic' | 'Predictive' | 'Pharmacodynamic';
    validationStatus: 'Validated' | 'Exploratory' | 'Candidate';
}

export interface PayerValueProp {
    sourceStudyId: string;
    targetPayerSegment: 'National' | 'Regional' | 'Employer' | 'Integrated';
    primaryValueDriver: string; // e.g., "Reduction in hospitalizations"
    icerRange: [number, number]; // $/QALY
    predictedRebateImpact: number; // %
}

export interface HCPInsightProfile {
    specialty: string;
    clinicalConvictionScore: number; // 0-100
    prescribingAffinity: 'High' | 'Medium' | 'Low';
    unmetNeedInterest: string[];
}

/**
 * Mock Clinical Knowledge Graph (CKG) State — Expanded for Payer & HCP
 */
export const CLINICAL_KNOWLEDGE_BASE = {
    studies: [
        {
            id: 'study-rwe- oncology-001',
            name: 'OncoEvidence: Asset-X vs SOC in NSCLC',
            attributes: {
                phase: 'RWE',
                therapeuticArea: 'Oncology',
                indication: 'Non-Small Cell Lung Cancer',
                regulatoryStatus: 'Marketed',
                populationSize: 12500
            } as ClinicalStudyAttributes
        }
    ],
    tteBlueprints: [
        {
            id: 'tte-config-001',
            studyId: 'study-rwe- oncology-001',
            name: 'Target Trial Emulation - 1L NSCLC',
            config: {
                indexDateCriteria: 'ICD-10 C34.9 + First Rx Oncology Asset',
                lookbackPeriodDays: 365,
                followUpPeriodDays: 730,
                exposureDefinition: 'At least 2 cycles of Asset-X',
                comparatorDefinition: 'Docetaxel Monotherapy',
                outcomeDefinition: 'Overall Survival (OS) from index date'
            } as TTEBlueprintConfiguration
        }
    ],
    payerEvidence: [
        {
            studyId: 'study-rwe- oncology-001',
            segment: 'National',
            valueProp: {
                sourceStudyId: 'study-rwe- oncology-001',
                targetPayerSegment: 'National',
                primaryValueDriver: '35% reduction in ER-related oncology visits',
                icerRange: [45000, 52000],
                predictedRebateImpact: 5.5
            } as PayerValueProp
        }
    ],
    hcpInsights: [
        {
            specialty: 'Medical Oncology',
            profiles: [
                {
                    specialty: 'Medical Oncology',
                    clinicalConvictionScore: 88,
                    prescribingAffinity: 'High',
                    unmetNeedInterest: ['Immunotherapy Resistance', 'Long-term Safety']
                } as HCPInsightProfile
            ]
        }
    ],
    biomarkers: [
        {
            id: 'bio-001',
            geneSymbol: 'EGFR',
            classification: 'Predictive',
            validationStatus: 'Validated'
        } as BiomarkerProfile,
        {
            id: 'bio-002',
            geneSymbol: 'PD-L1',
            classification: 'Predictive',
            validationStatus: 'Validated'
        } as BiomarkerProfile
    ]
};

/**
 * CKG Access Service (SRP: Decoupling agents from physical data)
 */
export const clinicalKGService = {
    getStudyDetails: (id: string) => CLINICAL_KNOWLEDGE_BASE.studies.find(s => s.id === id),
    getTTEBlueprint: (id: string) => CLINICAL_KNOWLEDGE_BASE.tteBlueprints.find(t => t.id === id),
    getBiomarkersByStudy: (studyId: string) => {
        // Mock relationship mapping
        return CLINICAL_KNOWLEDGE_BASE.biomarkers;
    }
};
