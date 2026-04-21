/**
 * scripts/seed-jarvis-foundations.ts
 * 
 * Phase 1 Seed Script for Helix OS "Project J.A.R.V.I.S." branch.
 * Focuses on Context Engineering: Endorsed statuses, Warehouse descriptions, and DO Ontology.
 */

import {
    saveContextNode,
    saveWorkspaceGuide,
    saveSemanticModel,
    saveEntityDefinition,
    saveFieldDefinition,
    commitMemoryFragment,
    saveClassificationTag
} from "../lib/agents/semantic/data";

async function seedJarvisFoundations() {
    console.log("[JARVIS] Initializing Future Vision Context...");

    // ================================================================
    // 1. ENDORSED STATUSES & PERSONA CONTEXT
    // ================================================================

    const personas = [
        {
            id: 'node-persona-consumer',
            type: 'Team' as const,
            name: 'Data Consumers (Commercial & Clinical)',
            description: 'Business leaders requiring intuitive, conversational search via "Threads".',
            status: 'Certified' as const,
            metadata: { ltm_enabled: true, focus: 'Business Insights' }
        },
        {
            id: 'node-persona-ops',
            type: 'Team' as const,
            name: 'Data Ops (The SWAT Team)',
            description: 'Engineers managing predictive operations and autonomous self-healing agents.',
            status: 'Certified' as const,
            metadata: { telemetry_access: 'Full', lineage_depth: 'System-Level' }
        },
        {
            id: 'node-persona-steward',
            type: 'Team' as const,
            name: 'Data Stewards & Governance',
            description: 'Governance leads enforcing policy and deterministic guardrails.',
            status: 'Certified' as const,
            metadata: { policy_enforcement: 'Strict', audit_required: true }
        }
    ];

    for (const persona of personas) {
        await saveContextNode(persona);
    }

    // ================================================================
    // 2. WORKSPACE GUIDES (Tribal Knowledge)
    // ================================================================

    const jarvisGuides = [
        {
            id: 'guide-revenue-attribution',
            topic: 'Commercial Revenue Attribution',
            content: `1. Revenue is recognized only upon product shipment (Table: Sales_Master).
2. Cancellations within 24 hours are excluded from 'Gross Sales'.
3. Regional filters must use the 'ISO-3' country code standard.
4. Calculations for 'Net Margin' must subtract the 'Variable Cost' column in the Finance catalog.`,
            author: 'JARVIS Modeling Agent',
            lastUpdated: new Date()
        },
        {
            id: 'guide-nsclc-baseline',
            topic: 'NSCLC Clinical Standards',
            content: `1. NSCLC (Non-Small Cell Lung Cancer) must be mapped to DOID:3908.
2. Baseline measurements must be taken within 28 days of the first dose.
3. RECIST v1.1 standards apply for all response assessments.
4. CDISC SDTM standards are required for all regulatory submissions.`,
            author: 'Medical Affairs Agent',
            lastUpdated: new Date()
        }
    ];

    for (const guide of jarvisGuides) {
        await saveWorkspaceGuide(guide);
    }

    // ================================================================
    // 3. SEMANTIC MODELS & DO ONTOLOGY
    // ================================================================

    const semanticModels = [
        {
            id: 'model-nsclc-prevalence',
            name: 'NSCLC Global Prevalence',
            definition: 'SELECT country, SUM(patient_count) FROM epidemiological_data WHERE disease_curie = "DOID:3908" GROUP BY country',
            ontologyStandard: 'HDO' as const,
            ontologyPath: ['DOID:4', 'DOID:162', 'DOID:3908'],
            HDO_CURIE: 'DOID:3908',
            status: 'Certified' as const
        },
        {
            id: 'model-hematologic-response',
            name: 'Hematologic Cancer Treatment Response',
            definition: 'SELECT patient_id, response_grade FROM clinical_events WHERE cancer_type_curie = "DOID:2531"',
            ontologyStandard: 'HDO' as const,
            ontologyPath: ['DOID:4', 'DOID:162', 'DOID:2531'],
            HDO_CURIE: 'DOID:2531',
            status: 'Blessed' as const
        },
        {
            id: 'model-meddra-mapping',
            name: 'MedDRA to SNOMED Mapping',
            definition: 'SELECT * FROM vocab_mapping WHERE source_vocab = "MedDRA" AND target_vocab = "SNOMED"',
            ontologyStandard: 'SNOMED' as const,
            ontologyPath: ['SCTID:404684003'],
            status: 'Certified' as const
        }
    ];

    for (const model of semanticModels) {
        await saveSemanticModel(model);
    }

    // ================================================================
    // 4. DISTRIBUTED SQL MEMORY (Initial Fragments)
    // ================================================================

    const memorySamples = [
        {
            id: 'mem-ltm-001',
            tier: 'LongTerm' as const,
            agentId: 'Agent-JARVIS-Master',
            content: 'User "Commercial Lead" prefers visualizations in "Space Blue" theme with emphasis on quarterly trends.',
            score: 1.0,
            factCheckStatus: 'Verified' as const,
            timestamp: new Date()
        },
        {
            id: 'mem-episodic-001',
            tier: 'Episodic' as const,
            agentId: 'Agent-DataOps-Sentinel',
            content: 'Observed query timeout on "ClinicalTrial__c" at 2026-03-02 23:45. Automated partition cleanup scheduled for tonight.',
            score: 0.9,
            factCheckStatus: 'Verified' as const,
            timestamp: new Date()
        },
        {
            id: 'mem-stm-001',
            tier: 'ShortTerm' as const,
            sessionId: 'session-demo-001',
            agentId: 'Agent-Notebook-Accelerator',
            content: 'Generating SQL for "Pipeline Trending Q1 2026" based on the Revenue Attribution guide.',
            score: 1.0,
            factCheckStatus: 'Unverified' as const,
            timestamp: new Date()
        }
    ];

    for (const mem of memorySamples) {
        await commitMemoryFragment(mem);
    }

    // ================================================================
    // 5. WAREHOUSE DESCRIPTIONS (Certified Entities)
    // ================================================================

    const entities = [
        {
            id: 'ent-market-share',
            name: 'Market Share Data',
            apiName: 'MarketShare__c',
            description: 'Certified market share data for commercial planning. Aggregated by molecule and region.',
            sourceTable: 'commercial_market_share',
            primaryKey: 'id',
            status: 'Certified' as const,
            owner: 'Commercial Ops',
            domain: 'Commercial',
            qualityScore: 99,
            tags: ['tag-production', 'tag-confidential'],
            metadata: { last_certified: '2026-03-01' }
        },
        {
            id: 'ent-patient-genomics',
            name: 'Patient Genomic Variance',
            apiName: 'PatientGenomics__c',
            description: 'Highly sensitive genomic sequencing data mapped to variants and therapeutic responses.',
            sourceTable: 'genomic_records',
            primaryKey: 'patient_id',
            status: 'Blessed' as const,
            owner: 'Medical Affairs',
            domain: 'Clinical',
            qualityScore: 92,
            tags: ['tag-phi', 'tag-hipaa'],
            metadata: { data_standard: 'GA4GH' }
        }
    ];

    for (const entity of entities) {
        await saveEntityDefinition(entity);
    }

    console.log("[JARVIS] Seed complete. Foundations deployed.");
}

seedJarvisFoundations().catch(console.error);
