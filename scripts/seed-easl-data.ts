/**
 * scripts/seed-easl-data.ts
 * 
 * Pre-populates the Enterprise Agentic Semantic Layer (EASL) with 
 * foundational context, semantic models, and workspace guides.
 */

import {
    saveContextNode,
    saveWorkspaceGuide,
    saveSemanticModel
} from "../lib/agents/semantic/data";

async function seedEASL() {
    console.log("[EASL] Seeding foundational semantic substrate...");

    // 1. Seed Context Nodes (Collections, Teams, Themes)
    await saveContextNode({
        id: 'coll-oncology-001',
        type: 'Collection',
        name: 'Global Oncology Clinical Trials',
        description: 'Primary repository for Phase I-III oncology trials across US and EU regions.',
        status: 'Certified',
        metadata: { region: 'Global', sensitivity: 'High (PHI)' }
    });

    await saveContextNode({
        id: 'team-cv-commercial',
        type: 'Team',
        name: 'Cardiovascular Commercial Ops',
        description: 'Commercial operations team for CV therapies, managing market access and field sales data.',
        status: 'Blessed',
        metadata: { team_lead: 'Sarah Chen' }
    });

    // 2. Seed Workspace Guides (Tribal Knowledge)
    await saveWorkspaceGuide({
        id: 'guide-enrollment-gap',
        topic: 'Enrollment Gap Analysis',
        content: `Calculated as (Planned Enrollment - Actual Enrollment) / Planned Enrollment. 
        Alert Thresholds:
        - > 10%: Warning (Yellow)
        - > 20%: Action Required (Red)
        Always verify against the 'Oncology Gold Standard' schema for planned numbers.`,
        author: 'EASL Modeling Agent',
        lastUpdated: new Date()
    });

    // 3. Seed Semantic Models (Ontologies & Rules)
    await saveSemanticModel({
        id: 'model-trial-attrition',
        name: 'Patient Attrition Logic',
        definition: 'SELECT cohort_id, COUNT(*) as drops FROM patient_events WHERE event_type = "WITHDRAWAL"',
        ontologyStandard: 'HDO',
        ontologyPath: ['DOID:162', 'DOID:001'],
        HDO_CURIE: 'DOID:162',
        status: 'Certified'
    });

    await saveSemanticModel({
        id: 'model-synthea-prediabetes',
        name: 'Synthea: Prediabetes Screening Logic',
        definition: 'SELECT patient_id, COUNT(*) as cond_count FROM synthea_conditions WHERE display = "Prediabetes" GROUP BY patient_id',
        ontologyStandard: 'SNOMED',
        ontologyPath: ['SCTID:15777000'],
        status: 'Certified'
    });

    console.log("[EASL] Seeding complete. Semantic layer is now initialized.");
}

seedEASL().catch(console.error);
