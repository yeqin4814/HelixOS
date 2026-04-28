/**
 * scripts/seed-easl-data.ts
 * 
 * Comprehensive seed script for the Enterprise Agentic Semantic Layer (EASL).
 * Seeds context nodes, semantic models, entity/field definitions, 
 * entity relationships, business glossary, data quality rules, 
 * classification tags, and metadata version history.
 */

import {
    saveContextNode,
    saveWorkspaceGuide,
    saveSemanticModel,
    saveEntityDefinition,
    saveFieldDefinition,
    saveEntityRelationship,
    saveGlossaryTerm,
    saveDataQualityRule,
    saveClassificationTag,
    saveMetadataVersion
} from "../../packages/core/agents/src/semantic/data";

async function seedEASL() {
    console.log("[EASL] Seeding foundational semantic substrate...");

    // ================================================================
    // 1. CONTEXT NODES
    // ================================================================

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

    await saveContextNode({
        id: 'coll-rwe-001',
        type: 'Collection',
        name: 'Real World Evidence Repository',
        description: 'Curated RWE datasets from claims, EHR, and registry sources.',
        status: 'Certified',
        metadata: { sources: ['Claims', 'EHR', 'Registry'], region: 'US' }
    });

    // ================================================================
    // 2. WORKSPACE GUIDES
    // ================================================================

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

    // ================================================================
    // 3. SEMANTIC MODELS
    // ================================================================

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

    // ================================================================
    // 4. CLASSIFICATION TAGS
    // ================================================================

    const tags = [
        { id: 'tag-phi', category: 'SENSITIVITY' as const, label: 'PHI', color: '#EF4444', description: 'Protected Health Information under HIPAA' },
        { id: 'tag-pii', category: 'SENSITIVITY' as const, label: 'PII', color: '#F97316', description: 'Personally Identifiable Information' },
        { id: 'tag-confidential', category: 'SENSITIVITY' as const, label: 'Confidential', color: '#EAB308', description: 'Internal confidential data' },
        { id: 'tag-oncology', category: 'DOMAIN' as const, label: 'Oncology', color: '#8B5CF6', description: 'Oncology therapeutic area' },
        { id: 'tag-cardiology', category: 'DOMAIN' as const, label: 'Cardiology', color: '#EC4899', description: 'Cardiovascular therapeutic area' },
        { id: 'tag-immunology', category: 'DOMAIN' as const, label: 'Immunology', color: '#06B6D4', description: 'Immunology therapeutic area' },
        { id: 'tag-hipaa', category: 'REGULATORY' as const, label: 'HIPAA', color: '#10B981', description: 'Subject to HIPAA Privacy Rule' },
        { id: 'tag-fda-part11', category: 'REGULATORY' as const, label: 'FDA 21 CFR Part 11', color: '#14B8A6', description: 'Electronic records regulation' },
        { id: 'tag-cdisc', category: 'REGULATORY' as const, label: 'CDISC Compliant', color: '#3B82F6', description: 'CDISC SDTM/ADaM compliant' },
        { id: 'tag-production', category: 'LIFECYCLE' as const, label: 'Production', color: '#22C55E', description: 'Production-grade data asset' },
        { id: 'tag-staging', category: 'LIFECYCLE' as const, label: 'Staging', color: '#A855F7', description: 'In staging/validation' },
    ];

    for (const tag of tags) {
        await saveClassificationTag(tag);
    }

    // ================================================================
    // 5. ENTITY DEFINITIONS
    // ================================================================

    const entities = [
        {
            id: 'ent-clinical-trial',
            name: 'Clinical Trial',
            apiName: 'ClinicalTrial__c',
            description: 'Represents a clinical study with protocol design, endpoints, and enrollment tracking across global sites.',
            sourceTable: 'clinical_trials',
            primaryKey: 'trial_id',
            status: 'Certified' as const,
            owner: 'Dr. Maria Santos',
            domain: 'Clinical',
            qualityScore: 94,
            tags: ['tag-oncology', 'tag-cdisc', 'tag-production'],
            metadata: { record_count: 2847, last_refresh: '2026-02-27T08:00:00Z' }
        },
        {
            id: 'ent-patient',
            name: 'Patient',
            apiName: 'Patient__c',
            description: 'De-identified patient record with demographics, consent status, and cohort assignment for clinical studies.',
            sourceTable: 'patients',
            primaryKey: 'patient_id',
            status: 'Certified' as const,
            owner: 'Clinical Data Management',
            domain: 'Clinical',
            qualityScore: 91,
            tags: ['tag-phi', 'tag-hipaa', 'tag-production'],
            metadata: { record_count: 45200, last_refresh: '2026-02-27T06:30:00Z' }
        },
        {
            id: 'ent-hcp',
            name: 'Healthcare Provider',
            apiName: 'HCP__c',
            description: 'Healthcare provider (investigator, physician, pharmacist) with NPI, specialty, and affiliation data.',
            sourceTable: 'hcp_master',
            primaryKey: 'hcp_id',
            status: 'Blessed' as const,
            owner: 'Commercial Ops Team',
            domain: 'Commercial',
            qualityScore: 87,
            tags: ['tag-pii', 'tag-confidential', 'tag-production'],
            metadata: { record_count: 18900, last_refresh: '2026-02-26T12:00:00Z' }
        },
        {
            id: 'ent-drug-product',
            name: 'Drug Product',
            apiName: 'DrugProduct__c',
            description: 'Pharmaceutical product with NDC codes, formulation, dosage, and regulatory approval status.',
            sourceTable: 'drug_products',
            primaryKey: 'product_id',
            status: 'Certified' as const,
            owner: 'Regulatory Affairs',
            domain: 'Regulatory',
            qualityScore: 98,
            tags: ['tag-fda-part11', 'tag-production'],
            metadata: { record_count: 342, last_refresh: '2026-02-28T00:00:00Z' }
        },
        {
            id: 'ent-adverse-event',
            name: 'Adverse Event',
            apiName: 'AdverseEvent__c',
            description: 'Reported adverse events with MedDRA coding, severity grading, causality assessment, and resolution status.',
            sourceTable: 'adverse_events',
            primaryKey: 'ae_id',
            status: 'Certified' as const,
            owner: 'Drug Safety & Pharmacovigilance',
            domain: 'Safety',
            qualityScore: 96,
            tags: ['tag-phi', 'tag-hipaa', 'tag-fda-part11', 'tag-production'],
            metadata: { record_count: 12450, last_refresh: '2026-02-27T18:00:00Z' }
        },
        {
            id: 'ent-lab-result',
            name: 'Lab Result',
            apiName: 'LabResult__c',
            description: 'Laboratory test results with LOINC codes, reference ranges, specimen type, and collection metadata.',
            sourceTable: 'lab_results',
            primaryKey: 'lab_id',
            status: 'Blessed' as const,
            owner: 'Biostatistics',
            domain: 'Clinical',
            qualityScore: 82,
            tags: ['tag-phi', 'tag-cdisc', 'tag-staging'],
            metadata: { record_count: 287000, last_refresh: '2026-02-25T10:00:00Z' }
        },
    ];

    for (const entity of entities) {
        await saveEntityDefinition(entity);
    }

    // ================================================================
    // 6. FIELD DEFINITIONS
    // ================================================================

    // -- Clinical Trial Fields --
    const trialFields = [
        { id: 'f-trial-id', entityId: 'ent-clinical-trial', name: 'Trial ID', apiName: 'trial_id', dataType: 'STRING' as const, isPii: false, nullable: false, semanticTag: 'CDISC.SDTM.DM.STUDYID', description: 'Unique trial identifier (NCT number).' },
        { id: 'f-trial-title', entityId: 'ent-clinical-trial', name: 'Trial Title', apiName: 'title', dataType: 'STRING' as const, isPii: false, description: 'Official title of the clinical trial.' },
        { id: 'f-trial-phase', entityId: 'ent-clinical-trial', name: 'Phase', apiName: 'phase', dataType: 'STRING' as const, isPii: false, validationRule: "IN ('Phase I', 'Phase II', 'Phase III', 'Phase IV')", description: 'Clinical development phase.' },
        { id: 'f-trial-status', entityId: 'ent-clinical-trial', name: 'Status', apiName: 'status', dataType: 'STRING' as const, isPii: false, description: 'Current trial status (Recruiting, Active, Completed).' },
        { id: 'f-trial-sponsor', entityId: 'ent-clinical-trial', name: 'Sponsor', apiName: 'sponsor', dataType: 'STRING' as const, isPii: false, description: 'Sponsoring organization.' },
        { id: 'f-trial-start-date', entityId: 'ent-clinical-trial', name: 'Start Date', apiName: 'start_date', dataType: 'DATE' as const, isPii: false, nullable: false, semanticTag: 'CDISC.SDTM.DM.RFSTDTC', description: 'Date the trial began enrollment.' },
        { id: 'f-trial-enrollment', entityId: 'ent-clinical-trial', name: 'Target Enrollment', apiName: 'target_enrollment', dataType: 'NUMBER' as const, isPii: false, description: 'Planned number of participants.' },
    ];

    // -- Patient Fields --
    const patientFields = [
        { id: 'f-pat-id', entityId: 'ent-patient', name: 'Patient ID', apiName: 'patient_id', dataType: 'STRING' as const, isPii: false, nullable: false, description: 'De-identified patient identifier.' },
        { id: 'f-pat-age', entityId: 'ent-patient', name: 'Age', apiName: 'age', dataType: 'NUMBER' as const, isPii: false, semanticTag: 'CDISC.SDTM.DM.AGE', description: 'Patient age at enrollment.' },
        { id: 'f-pat-sex', entityId: 'ent-patient', name: 'Sex', apiName: 'sex', dataType: 'STRING' as const, isPii: false, validationRule: "IN ('M', 'F', 'U')", semanticTag: 'CDISC.SDTM.DM.SEX', description: 'Biological sex of the patient.' },
        { id: 'f-pat-consent', entityId: 'ent-patient', name: 'Consent Date', apiName: 'consent_date', dataType: 'DATE' as const, isPii: false, nullable: false, semanticTag: 'CDISC.SDTM.DM.RFICDTC', description: 'Date informed consent was collected.', glossaryTermId: 'gl-informed-consent' },
        { id: 'f-pat-ethnicity', entityId: 'ent-patient', name: 'Ethnicity', apiName: 'ethnicity', dataType: 'STRING' as const, isPii: true, semanticTag: 'CDISC.SDTM.DM.ETHNIC', description: 'Self-reported ethnicity.' },
    ];

    // -- Adverse Event Fields --
    const aeFields = [
        { id: 'f-ae-id', entityId: 'ent-adverse-event', name: 'AE ID', apiName: 'ae_id', dataType: 'STRING' as const, isPii: false, nullable: false, description: 'Unique adverse event identifier.' },
        { id: 'f-ae-term', entityId: 'ent-adverse-event', name: 'Preferred Term', apiName: 'preferred_term', dataType: 'STRING' as const, isPii: false, semanticTag: 'MedDRA.PT', description: 'MedDRA preferred term for the adverse event.', glossaryTermId: 'gl-sae' },
        { id: 'f-ae-severity', entityId: 'ent-adverse-event', name: 'Severity Grade', apiName: 'severity_grade', dataType: 'NUMBER' as const, isPii: false, validationRule: 'BETWEEN 1 AND 5', semanticTag: 'CTCAE.Grade', description: 'CTCAE severity grade (1-5).' },
        { id: 'f-ae-serious', entityId: 'ent-adverse-event', name: 'Serious', apiName: 'is_serious', dataType: 'BOOLEAN' as const, isPii: false, description: 'Whether the event meets SAE criteria.' },
        { id: 'f-ae-onset', entityId: 'ent-adverse-event', name: 'Onset Date', apiName: 'onset_date', dataType: 'DATE' as const, isPii: false, semanticTag: 'CDISC.SDTM.AE.AESTDTC', description: 'Date the adverse event began.' },
    ];

    // -- HCP Fields --
    const hcpFields = [
        { id: 'f-hcp-id', entityId: 'ent-hcp', name: 'HCP ID', apiName: 'hcp_id', dataType: 'STRING' as const, isPii: false, nullable: false, description: 'Unique HCP identifier.' },
        { id: 'f-hcp-name', entityId: 'ent-hcp', name: 'Full Name', apiName: 'full_name', dataType: 'STRING' as const, isPii: true, description: 'Full legal name of the healthcare provider.' },
        { id: 'f-hcp-npi', entityId: 'ent-hcp', name: 'NPI', apiName: 'npi', dataType: 'STRING' as const, isPii: true, validationRule: 'LENGTH = 10', description: 'National Provider Identifier (10-digit).' },
        { id: 'f-hcp-specialty', entityId: 'ent-hcp', name: 'Specialty', apiName: 'specialty', dataType: 'STRING' as const, isPii: false, description: 'Medical specialty (e.g., Oncology, Cardiology).' },
    ];

    // -- Drug Product Fields --
    const drugFields = [
        { id: 'f-drug-id', entityId: 'ent-drug-product', name: 'Product ID', apiName: 'product_id', dataType: 'STRING' as const, isPii: false, nullable: false, description: 'Unique drug product identifier.' },
        { id: 'f-drug-name', entityId: 'ent-drug-product', name: 'Brand Name', apiName: 'brand_name', dataType: 'STRING' as const, isPii: false, description: 'Marketed brand name.' },
        { id: 'f-drug-ndc', entityId: 'ent-drug-product', name: 'NDC Code', apiName: 'ndc_code', dataType: 'STRING' as const, isPii: false, description: 'National Drug Code.' },
        { id: 'f-drug-approval', entityId: 'ent-drug-product', name: 'Approval Date', apiName: 'approval_date', dataType: 'DATE' as const, isPii: false, description: 'FDA approval date.' },
    ];

    // -- Lab Result Fields --
    const labFields = [
        { id: 'f-lab-id', entityId: 'ent-lab-result', name: 'Lab ID', apiName: 'lab_id', dataType: 'STRING' as const, isPii: false, nullable: false, description: 'Unique lab result identifier.' },
        { id: 'f-lab-test', entityId: 'ent-lab-result', name: 'Test Name', apiName: 'test_name', dataType: 'STRING' as const, isPii: false, semanticTag: 'LOINC', description: 'Laboratory test name with LOINC mapping.' },
        { id: 'f-lab-value', entityId: 'ent-lab-result', name: 'Result Value', apiName: 'result_value', dataType: 'NUMBER' as const, isPii: false, semanticTag: 'CDISC.SDTM.LB.LBORRES', description: 'Numeric test result.' },
        { id: 'f-lab-unit', entityId: 'ent-lab-result', name: 'Unit', apiName: 'unit', dataType: 'STRING' as const, isPii: false, semanticTag: 'CDISC.SDTM.LB.LBORRESU', description: 'Unit of measurement (e.g., mg/dL, mmol/L).' },
        { id: 'f-lab-date', entityId: 'ent-lab-result', name: 'Collection Date', apiName: 'collection_date', dataType: 'DATE' as const, isPii: false, semanticTag: 'CDISC.SDTM.LB.LBDTC', description: 'Date the specimen was collected.' },
    ];

    const allFields = [...trialFields, ...patientFields, ...aeFields, ...hcpFields, ...drugFields, ...labFields];
    for (const field of allFields) {
        await saveFieldDefinition(field);
    }

    // ================================================================
    // 7. ENTITY RELATIONSHIPS
    // ================================================================

    const relationships = [
        { id: 'rel-trial-patient', sourceEntityId: 'ent-clinical-trial', targetEntityId: 'ent-patient', type: 'ONE_TO_MANY' as const, joinKey: 'trial_id', description: 'A trial enrolls many patients.' },
        { id: 'rel-patient-ae', sourceEntityId: 'ent-patient', targetEntityId: 'ent-adverse-event', type: 'ONE_TO_MANY' as const, joinKey: 'patient_id', description: 'A patient may experience multiple adverse events.' },
        { id: 'rel-patient-lab', sourceEntityId: 'ent-patient', targetEntityId: 'ent-lab-result', type: 'ONE_TO_MANY' as const, joinKey: 'patient_id', description: 'A patient has multiple lab results over time.' },
        { id: 'rel-trial-drug', sourceEntityId: 'ent-clinical-trial', targetEntityId: 'ent-drug-product', type: 'MANY_TO_MANY' as const, joinKey: 'trial_drug_map', description: 'Trials investigate one or more drug products.' },
        { id: 'rel-hcp-trial', sourceEntityId: 'ent-hcp', targetEntityId: 'ent-clinical-trial', type: 'MANY_TO_MANY' as const, joinKey: 'investigator_map', description: 'HCPs serve as investigators on clinical trials.' },
    ];

    for (const rel of relationships) {
        await saveEntityRelationship(rel);
    }

    // ================================================================
    // 8. BUSINESS GLOSSARY
    // ================================================================

    const glossaryTerms = [
        { id: 'gl-sae', term: 'Serious Adverse Event', abbreviation: 'SAE', definition: 'An adverse event that results in death, is life-threatening, requires inpatient hospitalization or prolongation of existing hospitalization, results in persistent or significant disability/incapacity, or is a congenital anomaly/birth defect.', domain: 'Safety' as const, steward: 'Drug Safety & Pharmacovigilance', synonyms: ['Serious AE'], status: 'Certified' as const },
        { id: 'gl-itt', term: 'Intention-to-Treat Population', abbreviation: 'ITT', definition: 'All randomized patients who received at least one dose of study drug, analyzed according to their randomized treatment assignment regardless of protocol adherence.', domain: 'Clinical' as const, steward: 'Biostatistics', synonyms: ['Full Analysis Set', 'FAS'], status: 'Certified' as const },
        { id: 'gl-orr', term: 'Objective Response Rate', abbreviation: 'ORR', definition: 'The proportion of patients with tumor size reduction of a predefined amount and for a minimum time period, including complete response (CR) and partial response (PR).', domain: 'Clinical' as const, steward: 'Medical Affairs', status: 'Certified' as const },
        { id: 'gl-pfs', term: 'Progression-Free Survival', abbreviation: 'PFS', definition: 'The length of time during and after treatment that a patient lives without the disease getting worse, measured from randomization to first documented progression or death.', domain: 'Clinical' as const, steward: 'Biostatistics', synonyms: ['Time to Progression'], relatedTerms: ['gl-orr'], status: 'Certified' as const },
        { id: 'gl-informed-consent', term: 'Informed Consent', abbreviation: 'IC', definition: 'A process by which a subject voluntarily confirms willingness to participate in a clinical trial, after having been informed of all aspects relevant to the decision to participate.', domain: 'Regulatory' as const, steward: 'Clinical Operations', synonyms: ['ICF'], status: 'Certified' as const },
        { id: 'gl-ndc', term: 'National Drug Code', abbreviation: 'NDC', definition: 'A unique 10-digit, 3-segment number assigned by the FDA to identify each drug product, including labeler, product, and package size.', domain: 'Regulatory' as const, steward: 'Regulatory Affairs', status: 'Certified' as const },
        { id: 'gl-rwe', term: 'Real World Evidence', abbreviation: 'RWE', definition: 'Clinical evidence derived from analysis of real world data (RWD) relating to effectiveness and safety of medical products as used in routine clinical practice.', domain: 'RWE' as const, steward: 'RWE Analytics Team', synonyms: ['Real-World Evidence'], status: 'Blessed' as const },
        { id: 'gl-npi', term: 'National Provider Identifier', abbreviation: 'NPI', definition: 'A unique 10-digit identification number assigned to healthcare providers in the United States by CMS.', domain: 'Commercial' as const, steward: 'Data Operations', status: 'Certified' as const },
        { id: 'gl-meddra', term: 'Medical Dictionary for Regulatory Activities', abbreviation: 'MedDRA', definition: 'A standardized medical terminology used in the registration, documentation, and safety monitoring of medical products throughout the product lifecycle.', domain: 'Safety' as const, steward: 'Drug Safety & Pharmacovigilance', status: 'Certified' as const },
        { id: 'gl-loinc', term: 'Logical Observation Identifiers Names and Codes', abbreviation: 'LOINC', definition: 'A universal code system for identifying laboratory and clinical observations, tests, and measurements, maintained by the Regenstrief Institute.', domain: 'Clinical' as const, steward: 'Laboratory Data Management', status: 'Blessed' as const },
    ];

    for (const term of glossaryTerms) {
        await saveGlossaryTerm(term);
    }

    // ================================================================
    // 9. DATA QUALITY RULES
    // ================================================================

    const qualityRules = [
        // Clinical Trial
        { id: 'dq-trial-completeness', entityId: 'ent-clinical-trial', dimension: 'COMPLETENESS' as const, ruleName: 'Trial Core Fields Complete', ruleExpression: "SELECT COUNT(*) * 100.0 / (SELECT COUNT(*) FROM clinical_trials) FROM clinical_trials WHERE title IS NOT NULL AND phase IS NOT NULL AND status IS NOT NULL", threshold: 95, currentScore: 97.2, lastEvaluated: new Date('2026-02-27'), status: 'ACTIVE' as const },
        { id: 'dq-trial-freshness', entityId: 'ent-clinical-trial', dimension: 'FRESHNESS' as const, ruleName: 'Trial Data Currency', ruleExpression: "MAX(updated_at) < NOW() - INTERVAL '24 hours'", threshold: 90, currentScore: 94.0, lastEvaluated: new Date('2026-02-27'), status: 'ACTIVE' as const },
        // Patient
        { id: 'dq-pat-completeness', entityId: 'ent-patient', dimension: 'COMPLETENESS' as const, ruleName: 'Patient Demographics Complete', ruleExpression: "NOT NULL: patient_id, age, sex, consent_date", threshold: 98, currentScore: 95.8, lastEvaluated: new Date('2026-02-27'), status: 'ACTIVE' as const },
        { id: 'dq-pat-uniqueness', entityId: 'ent-patient', dimension: 'UNIQUENESS' as const, ruleName: 'Patient ID Uniqueness', ruleExpression: "COUNT(DISTINCT patient_id) = COUNT(*)", threshold: 100, currentScore: 100.0, lastEvaluated: new Date('2026-02-27'), status: 'ACTIVE' as const },
        // HCP
        { id: 'dq-hcp-validity', entityId: 'ent-hcp', dimension: 'VALIDITY' as const, ruleName: 'NPI Format Valid', ruleExpression: "LENGTH(npi) = 10 AND npi GLOB '[0-9]*'", threshold: 95, currentScore: 92.3, lastEvaluated: new Date('2026-02-26'), status: 'FAILING' as const },
        { id: 'dq-hcp-freshness', entityId: 'ent-hcp', dimension: 'FRESHNESS' as const, ruleName: 'HCP Data Refresh', ruleExpression: "MAX(updated_at) within 48 hours", threshold: 85, currentScore: 87.0, lastEvaluated: new Date('2026-02-26'), status: 'ACTIVE' as const },
        // Adverse Event
        { id: 'dq-ae-completeness', entityId: 'ent-adverse-event', dimension: 'COMPLETENESS' as const, ruleName: 'AE MedDRA Coded', ruleExpression: "preferred_term IS NOT NULL AND severity_grade IS NOT NULL", threshold: 99, currentScore: 99.4, lastEvaluated: new Date('2026-02-27'), status: 'ACTIVE' as const },
        { id: 'dq-ae-consistency', entityId: 'ent-adverse-event', dimension: 'CONSISTENCY' as const, ruleName: 'AE Severity vs Serious Flag', ruleExpression: "IF severity_grade >= 3 THEN is_serious = TRUE", threshold: 95, currentScore: 96.8, lastEvaluated: new Date('2026-02-27'), status: 'ACTIVE' as const },
        // Drug Product
        { id: 'dq-drug-accuracy', entityId: 'ent-drug-product', dimension: 'ACCURACY' as const, ruleName: 'NDC Code Accuracy', ruleExpression: "ndc_code matches FDA NDC Directory", threshold: 99, currentScore: 99.7, lastEvaluated: new Date('2026-02-28'), status: 'ACTIVE' as const },
        // Lab Result
        { id: 'dq-lab-completeness', entityId: 'ent-lab-result', dimension: 'COMPLETENESS' as const, ruleName: 'Lab Value and Unit Present', ruleExpression: "result_value IS NOT NULL AND unit IS NOT NULL", threshold: 90, currentScore: 84.5, lastEvaluated: new Date('2026-02-25'), status: 'FAILING' as const },
        { id: 'dq-lab-validity', entityId: 'ent-lab-result', dimension: 'VALIDITY' as const, ruleName: 'Lab Value in Range', ruleExpression: "result_value BETWEEN ref_range_low AND ref_range_high", threshold: 85, currentScore: 78.2, lastEvaluated: new Date('2026-02-25'), status: 'FAILING' as const },
    ];

    for (const rule of qualityRules) {
        await saveDataQualityRule(rule);
    }

    // ================================================================
    // 10. METADATA VERSION HISTORY
    // ================================================================

    const versions = [
        { id: 'v-001', targetId: 'ent-clinical-trial', targetType: 'ENTITY' as const, changeType: 'CREATED' as const, changedBy: 'EASL Modeling Agent', changeSummary: 'Initial entity definition created with 7 core fields.', timestamp: new Date('2026-01-15') },
        { id: 'v-002', targetId: 'ent-clinical-trial', targetType: 'ENTITY' as const, changeType: 'UPDATED' as const, changedBy: 'Dr. Maria Santos', changeSummary: 'Added target_enrollment field and updated quality score from 89 to 94.', timestamp: new Date('2026-02-10') },
        { id: 'v-003', targetId: 'ent-patient', targetType: 'ENTITY' as const, changeType: 'CREATED' as const, changedBy: 'EASL Modeling Agent', changeSummary: 'Initial patient entity with CDISC SDTM demographic mappings.', timestamp: new Date('2026-01-15') },
        { id: 'v-004', targetId: 'ent-adverse-event', targetType: 'ENTITY' as const, changeType: 'CREATED' as const, changedBy: 'Drug Safety & Pharmacovigilance', changeSummary: 'Adverse event entity with MedDRA coding and CTCAE grading.', timestamp: new Date('2026-01-20') },
        { id: 'v-005', targetId: 'ent-adverse-event', targetType: 'ENTITY' as const, changeType: 'UPDATED' as const, changedBy: 'Compliance Agent', changeSummary: 'Added FDA 21 CFR Part 11 tag for regulatory compliance audit trail.', timestamp: new Date('2026-02-05') },
        { id: 'v-006', targetId: 'ent-lab-result', targetType: 'ENTITY' as const, changeType: 'CREATED' as const, changedBy: 'Biostatistics', changeSummary: 'Lab result entity with LOINC mappings. Status: Staging.', timestamp: new Date('2026-02-01') },
        { id: 'v-007', targetId: 'ent-lab-result', targetType: 'ENTITY' as const, changeType: 'UPDATED' as const, changedBy: 'Quality Agent', changeSummary: 'Quality score dropped from 88 to 82 due to missing lab units. 2 quality rules now FAILING.', timestamp: new Date('2026-02-25') },
        { id: 'v-008', targetId: 'ent-hcp', targetType: 'ENTITY' as const, changeType: 'UPDATED' as const, changedBy: 'Data Operations', changeSummary: 'NPI validation rule added. 7.7% of records failing validation — flagged for remediation.', timestamp: new Date('2026-02-26') },
    ];

    for (const version of versions) {
        await saveMetadataVersion(version);
    }

    console.log("[EASL] Seeding complete. Semantic layer is now initialized.");
    console.log("[EASL] Summary: 3 context nodes, 2 semantic models, 6 entities, 30 fields, 5 relationships, 10 glossary terms, 11 quality rules, 11 tags, 8 version entries.");
}

seedEASL()
    .then(() => {
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
