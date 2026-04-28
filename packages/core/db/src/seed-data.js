/**
 * packages/core/db/src/seed-data.ts
 *
 * Foundational seed data for the Enterprise Agentic Semantic Layer (EASL).
 * This data is used to populate a fresh production database.
 */
export const FOUNDATIONAL_CONTEXT_NODES = [
    {
        id: 'coll-oncology-001',
        type: 'Collection',
        name: 'Global Oncology Clinical Trials',
        description: 'Primary repository for Phase I-III oncology trials across US and EU regions.',
        status: 'Certified',
        metadata: JSON.stringify({ region: 'Global', sensitivity: 'High (PHI)' })
    },
    {
        id: 'team-cv-commercial',
        type: 'Team',
        name: 'Cardiovascular Commercial Ops',
        description: 'Commercial operations team for CV therapies, managing market access and field sales data.',
        status: 'Blessed',
        metadata: JSON.stringify({ team_lead: 'Sarah Chen' })
    },
    {
        id: 'coll-rwe-001',
        type: 'Collection',
        name: 'Real World Evidence Repository',
        description: 'Curated RWE datasets from claims, EHR, and registry sources.',
        status: 'Certified',
        metadata: JSON.stringify({ sources: ['Claims', 'EHR', 'Registry'], region: 'US' })
    }
];
export const FOUNDATIONAL_GLOSSARY = [
    {
        id: 'gl-sae',
        term: 'Serious Adverse Event',
        abbreviation: 'SAE',
        definition: 'An adverse event that results in death, is life-threatening, or requires hospitalization.',
        domain: 'Safety',
        steward: 'Drug Safety',
        status: 'Certified'
    },
    {
        id: 'gl-itt',
        term: 'Intention-to-Treat Population',
        abbreviation: 'ITT',
        definition: 'All randomized patients who received at least one dose of study drug.',
        domain: 'Clinical',
        steward: 'Biostatistics',
        status: 'Certified'
    }
];
//# sourceMappingURL=seed-data.js.map