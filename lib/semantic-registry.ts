import { FunctionalZone } from './insights-data';

// --- Phase 1: Ontology Core Definitions ---
// In a mature system, this would be generated from an external registry service (like Cube or a Graph DB).

export type OntologyObjectType =
    | 'PatientCohort'
    | 'HCP'
    | 'TherapeuticAsset'
    | 'BusinessMetric'
    | 'AccessRequest';

export interface OntologyObject {
    id: string;
    type: OntologyObjectType;
    name: string;
    schemaRefs: string[]; // e.g., ['fact_claims', 'dim_provider']
}

export type OntologyActionType =
    | 'ExecuteAnalyticalStencil'
    | 'CreateCohortDefinition'
    | 'DispatchFieldAlert'
    | 'EscalateAccessRequest';

export interface OntologyAction {
    id: string;
    type: OntologyActionType;
    description: string;
    boundObjectType: OntologyObjectType;
    requiredPermissions: string[];
}

// --- Hardcoded Registry (Simulation of a connected Graph) ---

export const SEMANTIC_OBJECTS: OntologyObject[] = [
    { id: 'obj-101', type: 'PatientCohort', name: 'Real-World Patient Population', schemaRefs: ['fact_claims', 'dim_patient'] },
    { id: 'obj-201', type: 'HCP', name: 'Prescribing Physician', schemaRefs: ['dim_provider', 'fact_rx'] },
    { id: 'obj-301', type: 'TherapeuticAsset', name: 'Marketed Drug', schemaRefs: ['dim_product'] },
    { id: 'obj-401', type: 'AccessRequest', name: 'Marketplace Access Request', schemaRefs: ['access_requests'] }
];

export const SEMANTIC_ACTIONS: OntologyAction[] = [
    {
        id: 'action-execute-stencil',
        type: 'ExecuteAnalyticalStencil',
        description: 'Runs a formally defined business stencil against a bound object.',
        boundObjectType: 'PatientCohort',
        requiredPermissions: ['read:rwd']
    },
    {
        id: 'action-dispatch-alert',
        type: 'DispatchFieldAlert',
        description: 'Sends a targeted notification to a commercial or medical field team regarding an HCP.',
        boundObjectType: 'HCP',
        requiredPermissions: ['write:alerts']
    },
    {
        id: 'action-escalate-request',
        type: 'EscalateAccessRequest',
        description: 'Escalates an access request requiring manual intervention or review.',
        boundObjectType: 'AccessRequest',
        requiredPermissions: ['write:requests']
    }
];

// Context helper for the Orchestrator
export function getOntologyContextByDomain(zone: FunctionalZone | 'Global') {
    // In reality, this filters the graph by the namespace/domain tagging.
    return {
        availableObjects: SEMANTIC_OBJECTS,
        availableActions: SEMANTIC_ACTIONS
    };
}
