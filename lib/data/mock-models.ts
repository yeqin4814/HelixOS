import { AIModel } from "@/lib/domain/entities/ai-model"

export const MOCK_MODELS: AIModel[] = [
    {
        id: "gemma-4:latest",
        name: "Helix Legacy Reasoner",
        version: "4.0.0",
        purpose: "High-speed secondary reasoning and redundancy fallback for the primary Blackwell mesh.",
        riskLevel: "Medium",
        status: "Development",
        driftScore: 0.1,
        complianceStatus: "Compliant",
        trainingData: "PubMed, ClinicalTrials.gov, Medical EHR",
        standards: ["OMOP", "FHIR"],
        methodology: "Transformer / TurboQuant SM_121",
        trustScore: 99.5,
        trustStatement: "Maintained as a high-availability fallback to ensure operational continuity during primary mesh recalibration.",
        scores: {
            reasoning: 92,
            extraction: 90,
            speed: 85
        }
    },

    {
        id: "unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M",
        name: "Helix Advanced Reasoning Agent",
        version: "3.6.0",
        purpose: "High-fidelity strategic reasoning and regulatory-grade evidence synthesis.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.05,
        complianceStatus: "Compliant",
        trainingData: "PubMed, ClinicalTrials.gov, Regulatory Guideline corpus",
        standards: ["OMOP", "FHIR", "CDISC"],
        methodology: "Qwen 2.5/3.6 Architecture / Blackwell Optimized",
        trustScore: 99.8,
        trustStatement: "Demonstrates exceptional performance in multi-step clinical logic and synthetic trial design with audit-ready traceability.",
        scores: {
            reasoning: 99,
            extraction: 95,
            speed: 60
        }
    },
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
        standards: ["CDISC", "SDTM"],
        methodology: "XGBoost with weighted sampling",
        team: {
            internal: ["Clinical Data Science Hub", "Oncology R&D"],
            external: ["Stanford Oncology Consortium"]
        },
        objective: "Minimize trial enrollment duration by 30%",
        applications: ["Trial Planner Dashboard", "Recruitment Concierge"],
        datasets: ["Global Oncology EHR", "LabCorp Rare Disease Feed"],
        trustScore: 98.4,
        trustStatement: "Model exhibits exceptional precision in biomarker matching with zero detected demographic bias in clinical recruitment simulations."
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
        standards: ["OMOP", "FHIR"],
        methodology: "Recurrent Neural Network (LSTM)",
        team: {
            internal: ["Global Safety Ops", "Helix AI Core"]
        },
        objective: "Identify AE signals 2 weeks faster than traditional pharmacovigilance",
        applications: ["PV Signal Management Hub", "Sentinel Monitoring"],
        datasets: ["FDA FAERS", "Social Listening Stream"],
        trustScore: 94.2,
        trustStatement: "Real-time monitoring confirms signal sensitivity remains within safety margins, though drift in social media semantics requires quarterly recalibration."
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
        standards: ["CDISC"],
        trustScore: 88.5,
        trustStatement: "Lead optimization accuracy is trending upwards, but high variance in obscure protein fold predictions warrants human-in-the-loop review for orphan drug candidates."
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
        trainingData: "ERP Histories, Freight Logs",
        trustScore: 99.1,
        trustStatement: "Supply chain resilience is maximized; no critical routing failures or logistics bottlenecks detected in recent stress-testing cycles."
    },
    {
        id: "AI-011",
        name: "AlphaFold 3",
        version: "3.0.0",
        purpose: "Predicting structure and interactions of all life's molecules (proteins, DNA, RNA, ligands).",
        riskLevel: "Medium",
        status: "Production",
        driftScore: 0.05,
        complianceStatus: "Compliant",
        trainingData: "PDB, UniProt",
        standards: ["PDB", "mmCIF"],
        methodology: "Transformer with Diffusion-based geometric prior",
        team: {
            internal: ["DeepMind Science", "Google Research"],
            external: ["Isomorphic Labs"]
        },
        objective: "Achieve atomic-level accuracy for protein-ligand interactions",
        applications: ["Drug Design Studio", "Target Discovery API"],
        datasets: ["Protein Data Bank (PDB)", "UniProtKB"],
        trustScore: 99.8,
        trustStatement: "Predictions maintain near-experimental resolution; the system continues to lead globally in automated structure-guided lead discovery benchmarks."
    },
    {
        id: "AI-014",
        name: "Unlearn (TwinGen)",
        version: "4.2.0",
        purpose: "Generates prognostic digital twins for clinical trials to reduce required control arm size.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.8,
        complianceStatus: "Compliant",
        trainingData: "De-identified Clinical Trial Data (CDISC)",
        standards: ["CDISC", "SDTM"]
    }
]
