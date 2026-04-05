import { AIModel } from "@/lib/domain/entities/ai-model"

export const MOCK_MODELS: AIModel[] = [
    {
        id: "gemma4:31b",
        name: "Helix Reasoning Agent",
        version: "4.0.0",
        purpose: "Complex clinical reasoning and evidence synthesis via the Clinivisa engine.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.1,
        complianceStatus: "Compliant",
        trainingData: "PubMed, ClinicalTrials.gov, Medical EHR",
        standards: ["OMOP", "FHIR"],
        methodology: "Tiered Reasoning / Clinivisa Optimized",
        trustScore: 99.5,
        trustStatement: "Exhibits state-of-the-art capability in structured medical reasoning with near-zero hallucination rates in controlled clinical benchmarks.",
        scores: {
            reasoning: 98,
            extraction: 92,
            speed: 45
        }
    },
    {
        id: "qwen3.5:9b",
        name: "Helix Fast Response Agent",
        version: "3.5.0",
        purpose: "High-speed token generation for conversational clinical agents and simple triage.",
        riskLevel: "Low",
        status: "Production",
        driftScore: 0.2,
        complianceStatus: "Compliant",
        trainingData: "Large-scale conversational medical datasets",
        standards: ["FHIR"],
        methodology: "Flash Attention / Speculative Decoding",
        trustScore: 97.2,
        trustStatement: "Optimized for latency and accuracy in interactive clinical sessions while maintaining high throughput for parallelized task execution.",
        scores: {
            reasoning: 78,
            extraction: 85,
            speed: 99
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
    },
    {
        id: "AI-010",
        name: "Evo 2",
        version: "1.0.0",
        purpose: "Genomics foundation model trained on 1M+ genomes for sequence design and variant prediction.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.1,
        complianceStatus: "Compliant",
        trainingData: "100k+ bacterial and viral genomes",
        standards: ["FASTQ", "BAM"]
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
        id: "AI-012",
        name: "DNABERT-2",
        version: "2.1.0",
        purpose: "Transformer-based nucleotide representation for promoter and splice site identification.",
        riskLevel: "Low",
        status: "Staging",
        driftScore: 1.5,
        complianceStatus: "Compliant",
        trainingData: "Multispecies Reference Genomes"
    },
    {
        id: "AI-013",
        name: "DeepVariant",
        version: "1.6.0",
        purpose: "CNN-based variant caller for high-performance germline and somatic mutation discovery.",
        riskLevel: "High",
        status: "Production",
        driftScore: 0.3,
        complianceStatus: "Compliant",
        trainingData: "Genome in a Bottle (GIAB)"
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
    },
    {
        id: "AI-015",
        name: "Molformer",
        version: "2.5.1",
        purpose: "Large-scale molecular transformer for ADMET property prediction and lead optimization.",
        riskLevel: "Medium",
        status: "Development",
        driftScore: 4.2,
        complianceStatus: "Review Needed",
        trainingData: "ZINC, ChEMBL"
    },
    {
        id: "AI-016",
        name: "Lunit INSIGHT",
        version: "5.0.0",
        purpose: "DL-based chest X-ray and mammography triage for early cancer detection.",
        riskLevel: "High",
        status: "Staging",
        driftScore: 1.1,
        complianceStatus: "Compliant",
        trainingData: "Curated Medical Imaging Repositories",
        standards: ["DICOM"]
    },
    {
        id: "AI-017",
        name: "Enformer",
        version: "1.1.0",
        purpose: "Predicting gene expression and chromatin states from primary DNA sequence.",
        riskLevel: "Medium",
        status: "Production",
        driftScore: 0.9,
        complianceStatus: "Compliant",
        trainingData: "ENCODE, Roadmap Epigenomics"
    }
]
