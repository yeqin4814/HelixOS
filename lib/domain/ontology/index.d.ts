/**
 * Ontology Registry — Aggregator
 *
 * Composes all bounded-context ontology files into a unified registry.
 * This replaces the monolithic lib/semantic-registry.ts with a modular
 * structure where each context owns its own types and data.
 *
 * Usage:
 *   import { SEMANTIC_OBJECTS, SEMANTIC_ACTIONS, getOntologyContextByDomain } from '@/lib/domain/ontology';
 */
import type { FunctionalZone } from '@/lib/data/insights-data';
export type { OntologyObjectType, OntologyActionType, OntologyObject, OntologyAction } from './types';
export declare const SEMANTIC_OBJECTS: import("./types").OntologyObject[];
export declare const SEMANTIC_ACTIONS: import("./types").OntologyAction[];
/**
 * Returns ontology context filtered by functional zone.
 * Replaces the stub in the original semantic-registry.ts with
 * context-aware filtering using bounded context ownership.
 */
export declare function getOntologyContextByDomain(zone: FunctionalZone | 'Global'): {
    availableObjects: import("./types").OntologyObject[];
    availableActions: import("./types").OntologyAction[];
};
export { CLINICAL_OBJECTS, CLINICAL_ACTIONS } from './clinical-ontology';
export { COMMERCIAL_OBJECTS, COMMERCIAL_ACTIONS } from './commercial-ontology';
export { GOVERNANCE_OBJECTS, GOVERNANCE_ACTIONS } from './governance-ontology';
export { AI_OBJECTS, AI_ACTIONS } from './ai-ontology';
//# sourceMappingURL=index.d.ts.map