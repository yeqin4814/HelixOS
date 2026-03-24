/**
 * Semantic Registry — Backward-Compatible Facade
 *
 * This file previously contained the monolithic 750-line ontology definition.
 * It now re-exports from the decomposed bounded-context modules in
 * lib/domain/ontology/ for backward compatibility.
 *
 * New code should import directly from '@/lib/domain/ontology' or
 * the specific bounded context modules.
 *
 * @see lib/domain/ontology/clinical-ontology.ts
 * @see lib/domain/ontology/commercial-ontology.ts
 * @see lib/domain/ontology/governance-ontology.ts
 * @see lib/domain/ontology/ai-ontology.ts
 */

export {
    SEMANTIC_OBJECTS,
    SEMANTIC_ACTIONS,
    getOntologyContextByDomain,
    // Re-export types
    type OntologyObjectType,
    type OntologyActionType,
    type OntologyObject,
    type OntologyAction,
    // Re-export bounded context collections for direct access
    CLINICAL_OBJECTS,
    CLINICAL_ACTIONS,
    COMMERCIAL_OBJECTS,
    COMMERCIAL_ACTIONS,
    GOVERNANCE_OBJECTS,
    GOVERNANCE_ACTIONS,
    AI_OBJECTS,
    AI_ACTIONS,
} from './domain/ontology';
