import { AIModel } from "@/components/domain/model-card"

export const MOCK_MODELS: AIModel[] = [
    {
        id: "AI-001",
        name: "Clinical Recruit Predictor",
        version: "2.4.0",
        purpose: "Patient identification for stage III oncology trials focusing on rare biomarkers.",
        riskLevel: "High",
        status: "Production",
        driftScore: 1.2,
        complianceStatus: "Compliant",
        trainingData: "Patient Records, Lab Results",
        liveAssets: [
            { id: "ast-001", name: "Oncology EHR Stream", type: "Source", status: "Active", lastAccessed: "2m ago" },
            { id: "ast-002", name: "Patient Matching API", type: "Output", status: "Active", lastAccessed: "1m ago" }
        ],
        standards: ["CDISC", "SDTM"]
    },
    {
        id: "AI-002",
        name: "Adverse Event Signal Detector",
        version: "1.2.5",
        purpose: "Real-world data signal detection for post-market safety monitoring.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.5,
        complianceStatus: "Compliant",
        trainingData: "FDA FAERS, Social Media Feed",
        liveAssets: [
            { id: "ast-003", name: "Safety Signal Buffer", type: "Source", status: "Active", lastAccessed: "5m ago" }
        ],
        standards: ["OMOP", "FHIR"]
    },
    {
        id: "AI-003",
        name: "Compound Discovery Transformer",
        version: "4.1.0",
        purpose: "Transformer-based model for protein-ligand binding prediction in lead optimization.",
        riskLevel: "Medium",
        status: "Development",
        driftScore: 3.2,
        complianceStatus: "Review Needed",
        trainingData: "ChEMBL v33, PDB structures",
        standards: ["CDISC"]
    },
    {
        id: "AI-004",
        name: "Supply Chain Optimization Agent",
        version: "0.8.2",
        purpose: "Predictive logistics for global pharmaceutical distribution.",
        riskLevel: "Low",
        status: "Staging",
        driftScore: 0.8,
        complianceStatus: "Compliant",
        trainingData: "ERP Histories, Freight Logs"
    },
    {
        id: "AI-005",
        name: "Marketing Content Gen (LLM)",
        version: "1.0.0",
        purpose: "Brand-safe content generation for healthcare professional outreach.",
        riskLevel: "Medium",
        status: "Production",
        driftScore: 6.4,
        complianceStatus: "Review Needed",
        trainingData: "Approved Copy, Product Manuals",
        liveAssets: [
            { id: "ast-004", name: "CMS Integration", type: "Output", status: "Active", lastAccessed: "10m ago" }
        ]
    },
    {
        id: "AI-006",
        name: "R&D Document Summarizer",
        version: "2.1.0",
        purpose: "Automated synthesis of internal research papers and patent filings.",
        riskLevel: "Low",
        status: "Production",
        driftScore: 0.2,
        complianceStatus: "Compliant",
        trainingData: "Internal Knowledge Base",
        standards: ["FHIR"]
    },
    {
        id: "AI-007",
        name: "DMPK Prediction Engine",
        version: "3.5.1",
        purpose: "Metabolic clearance and drug-drug interaction risk assessment.",
        riskLevel: "High",
        status: "Staging",
        driftScore: 12.5,
        complianceStatus: "Non-Compliant",
        trainingData: "In-vitro assays, clinical PK"
    },
    {
        id: "AI-008",
        name: "Bio-Imaging Classifier",
        version: "1.1.2",
        purpose: "Cell morphology and phenotype analysis for high-content screening.",
        riskLevel: "Medium",
        status: "Development",
        driftScore: 2.1,
        complianceStatus: "Compliant",
        trainingData: "Microscopy Images (HCS)"
    },
    {
        id: "AI-009",
        name: "Inventory Demand Forecaster",
        version: "0.9.5",
        purpose: "Regional demand sensing for specialized therapeutics.",
        riskLevel: "Low",
        status: "Staging",
        driftScore: 0.4,
        complianceStatus: "Compliant",
        trainingData: "Regional Sales, Stock History"
    }
]
