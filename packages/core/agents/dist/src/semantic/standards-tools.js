import { tool } from 'ai';
import { z } from 'zod';
/**
 * EASL Standards Hardening — Specialized Tools
 *
 * These tools provide the "Rigid Logic" for CDISC (SDTM/ADaM) and OMOP CDM compliance.
 */
// --- Parameter Schemas ---
const CDISCMappingSchema = z.object({
    sourceField: z.string(),
    standard: z.enum(['SDTM', 'ADaM']),
    proposedVariable: z.string(),
    domain: z.string().optional()
});
const OMOPConceptSchema = z.object({
    term: z.string(),
    vocabularyId: z.string().optional()
});
const ComplianceGuardrailSchema = z.object({
    domain: z.enum(['Clinical', 'Commercial', 'Regulatory', 'RWE']),
    action: z.string()
});
// --- 1. CDISC Hardening Tools ---
export const validateCDISCMapping = tool({
    description: 'Validates if a proposed mapping conforms to CDISC (SDTM or ADaM) standards.',
    inputSchema: CDISCMappingSchema,
    execute: async ({ sourceField, standard, proposedVariable, domain }) => {
        // Logic synthesis check: In a real system, this would query a standard specification DB.
        const isValid = proposedVariable.startsWith('USUBJID') ||
            proposedVariable.length <= 8 && standard === 'SDTM' ||
            proposedVariable.endsWith('FL') && standard === 'ADaM'; // Simplified heuristics
        return {
            valid: isValid,
            standard,
            variable: proposedVariable,
            feedback: isValid ? `Conforms to ${standard} naming conventions.` : `Warning: Variable '${proposedVariable}' may violate ${standard} 8-character limit or naming standards.`,
            requirements: standard === 'SDTM' ? ['Max 8 chars', 'Must be uppercase', 'Must match domain spec'] : ['Flag variables must end in FL']
        };
    }
});
// --- 2. OMOP CDM Tools ---
export const getOMOPConceptMapping = tool({
    description: 'Suggests the standard OMOP Concept IDs for a given business term or source value.',
    inputSchema: OMOPConceptSchema,
    execute: async ({ term, vocabularyId }) => {
        // Mocking the OHDSI Athena lookup
        const mappings = {
            'Diabetes': { conceptId: 201826, conceptName: 'Diabetes mellitus', domainId: 'Condition', vocabularyId: 'SNOMED' },
            'Aspirin': { conceptId: 1112807, conceptName: 'Aspirin', domainId: 'Drug', vocabularyId: 'RxNorm' },
            'Death': { conceptId: 4306655, conceptName: 'Death', domainId: 'Observation', vocabularyId: 'SNOMED' }
        };
        const result = mappings[term] || { conceptId: 0, conceptName: 'No matching concept', status: 'Draft' };
        return {
            term,
            mapping: result,
            confidence: mappings[term] ? 0.98 : 0.1,
            recommendedAction: mappings[term] ? 'Endorse mapping' : 'Request manual steward review'
        };
    }
});
// --- 3. Regulatory Guardrail Tools ---
export const fetchRegulatoryGuardrails = tool({
    description: 'Retrieve specific regulatory constraints (FDA, HIPAA, GDPR) for a given domain and action.',
    inputSchema: ComplianceGuardrailSchema,
    execute: async ({ domain, action }) => {
        var _a;
        const guardrails = {
            'Clinical': {
                'Export': 'Data must be de-identified per HIPAA Safe Harbor; FDA 21 CFR Part 11 audit trail required.',
                'Notebook': 'Informed Consent Form (ICF) must be present in metadata before processing.'
            },
            'RWE': {
                'Join': 'Intersection of claims and clinical data must use deterministic matching on USUBJID only.'
            }
        };
        return {
            domain,
            action,
            guardrail: ((_a = guardrails[domain]) === null || _a === void 0 ? void 0 : _a[action]) || 'Standard enterprise security protocols apply.',
            compliant: true
        };
    }
});
//# sourceMappingURL=standards-tools.js.map