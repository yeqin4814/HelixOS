import { Patient, SyntheticDataset } from "./types";

/**
 * High-fidelity synthetic patient data generator (Synthea specification).
 * Generates realistic cohorts for RWE study prototyping.
 */

const CONDITIONS = [
    "Breast Cancer",
    "Non-Small Cell Lung Cancer",
    "Multiple Myeloma",
    "Type 2 Diabetes",
    "Hypertension",
    "Hyperlipidemia",
    "Chronic Kidney Disease",
    "Atrial Fibrillation"
];

const MEDICATIONS = [
    "Pembrolizumab",
    "Daratumumab",
    "Metformin",
    "Lisinopril",
    "Atorvastatin",
    "Aspirin",
    "Warfarin",
    "Ozempic"
];

const RACES = ["White", "Black", "Asian", "Native American", "Unknown"];
const ETHNICITIES = ["Hispanic", "Non-Hispanic", "Unknown"];

/**
 * Generates a single synthetic patient
 */
export function generatePatient(id: string): Patient {
    const gender = Math.random() > 0.5 ? "male" : "female";
    const birthYear = 1940 + Math.floor(Math.random() * 60);
    const month = 1 + Math.floor(Math.random() * 12);
    const day = 1 + Math.floor(Math.random() * 28);
    const birthDate = `${birthYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const numConditions = Math.floor(Math.random() * 3) + 1;
    const patientConditions = Array.from({ length: numConditions }).map(() =>
        CONDITIONS[Math.floor(Math.random() * CONDITIONS.length)]
    );

    const numMedications = Math.floor(Math.random() * 4);
    const patientMedications = Array.from({ length: numMedications }).map(() =>
        MEDICATIONS[Math.floor(Math.random() * MEDICATIONS.length)]
    );

    return {
        id,
        gender,
        birthDate,
        deceased: Math.random() > 0.95,
        race: RACES[Math.floor(Math.random() * RACES.length)],
        ethnicity: ETHNICITIES[Math.floor(Math.random() * ETHNICITIES.length)],
        conditions: [...new Set(patientConditions)],
        medications: [...new Set(patientMedications)]
    };
}

/**
 * Generates a cohort of patients
 */
export function generateCohort(size: number): Patient[] {
    return Array.from({ length: size }).map((_, i) => generatePatient(`PAT-${1000 + i}`));
}

/**
 * Mock datasets available for selection
 */
export const SYNTHETIC_DATASETS: SyntheticDataset[] = [
    {
        id: "oncology_rwd_10k",
        name: "Synthetic Oncology RWD (10k)",
        description: "Focuses on Multiple Myeloma and NSCLC patients with genomic biomarkers.",
        patientCount: 10000,
        lastGenerated: "2026-02-15",
        category: "Oncology",
        standards: ["CDISC", "SDTM"]
    },
    {
        id: "cardiometabolic_synthea",
        name: "Cardiometabolic Cohort (Synthea)",
        description: "General population dataset with T2D, Hypertension, and CKD comorbidities.",
        patientCount: 25000,
        lastGenerated: "2026-02-14",
        category: "Cardiovascular",
        standards: ["OMOP"]
    },
    {
        id: "rare_disease_registry",
        name: "Rare Disease Registry Mock",
        description: "Sparse dataset for orphan drug simulation (Acromegaly, GPP).",
        patientCount: 500,
        lastGenerated: "2026-02-10",
        category: "Rare Disease",
        standards: ["CDISC", "ADaM"]
    },
    {
        id: "mitre_synthea_fhir",
        name: "MITRE Synthea RWE Bundle",
        description: "Real-world synthetic patient data from the MITRE Box repository. Fully relational with FHIR mapping.",
        patientCount: 100,
        lastGenerated: "2026-02-27",
        category: "Clinical/RWE",
        standards: ["OMOP", "FHIR"]
    }
];
