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

import { CLINICAL_OBJECTS, CLINICAL_ACTIONS } from './clinical-ontology';
import { COMMERCIAL_OBJECTS, COMMERCIAL_ACTIONS } from './commercial-ontology';
import { GOVERNANCE_OBJECTS, GOVERNANCE_ACTIONS } from './governance-ontology';
import { AI_OBJECTS, AI_ACTIONS } from './ai-ontology';
import type { FunctionalZone } from '@/lib/data/insights-data';

// Re-export all types for consumers
export type { OntologyObjectType, OntologyActionType, OntologyObject, OntologyAction } from './types';

// ─── Aggregated Collections ────────────────────────────────────────────────────

export const SEMANTIC_OBJECTS = [
    ...CLINICAL_OBJECTS,
    ...COMMERCIAL_OBJECTS,
    ...GOVERNANCE_OBJECTS,
    ...AI_OBJECTS,
];

export const SEMANTIC_ACTIONS = [
    ...CLINICAL_ACTIONS,
    ...COMMERCIAL_ACTIONS,
    ...GOVERNANCE_ACTIONS,
    ...AI_ACTIONS,
];

// ─── Domain-Filtered Accessors ─────────────────────────────────────────────────

/**
 * Returns ontology context filtered by functional zone.
 * Replaces the stub in the original semantic-registry.ts with
 * context-aware filtering using bounded context ownership.
 */
export function getOntologyContextByDomain(zone: FunctionalZone | 'Global') {
    if (zone === 'Global') {
        return { availableObjects: SEMANTIC_OBJECTS, availableActions: SEMANTIC_ACTIONS };
    }

    // Map FunctionalZone → bounded context
    const zoneMapping: Record<string, { objects: typeof SEMANTIC_OBJECTS; actions: typeof SEMANTIC_ACTIONS }> = {
        'Clinical Operations': { objects: CLINICAL_OBJECTS, actions: CLINICAL_ACTIONS },
        'Evidence Generation': { objects: CLINICAL_OBJECTS, actions: CLINICAL_ACTIONS },
        'Marketplace': { objects: COMMERCIAL_OBJECTS, actions: COMMERCIAL_ACTIONS },
        'Partnership': { objects: COMMERCIAL_OBJECTS, actions: COMMERCIAL_ACTIONS },
        'Governance': { objects: GOVERNANCE_OBJECTS, actions: GOVERNANCE_ACTIONS },
        'Quality': { objects: GOVERNANCE_OBJECTS, actions: GOVERNANCE_ACTIONS },
        'AI Platform': { objects: AI_OBJECTS, actions: AI_ACTIONS },
    };

    const context = zoneMapping[zone];
    if (context) {
        return { availableObjects: context.objects, availableActions: context.actions };
    }

    // Fallback to full graph
    return { availableObjects: SEMANTIC_OBJECTS, availableActions: SEMANTIC_ACTIONS };
}

// ─── Re-export bounded context modules for direct access ───────────────────────

export { CLINICAL_OBJECTS, CLINICAL_ACTIONS } from './clinical-ontology';
export { COMMERCIAL_OBJECTS, COMMERCIAL_ACTIONS } from './commercial-ontology';
export { GOVERNANCE_OBJECTS, GOVERNANCE_ACTIONS } from './governance-ontology';
export { AI_OBJECTS, AI_ACTIONS } from './ai-ontology';
