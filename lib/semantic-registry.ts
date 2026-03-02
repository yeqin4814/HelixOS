import { FunctionalZone } from './insights-data';

// --- Phase 1: Ontology Core Definitions ---
// In a mature system, this would be generated from an external registry service (like Cube or a Graph DB).

export type OntologyObjectType =
    | 'PatientCohort'
    | 'HCP'
    | 'TherapeuticAsset'
    | 'BusinessMetric'
    | 'AccessRequest'
    | 'DataAsset'
    | 'QualityRule'
    | 'DataIncident'
    | 'PolicyDocument'
    | 'ComplianceAudit'
    | 'StudyProtocol'
    | 'SimulationCohort'
    | 'UserIdentity'
    | 'AccessRole'
    | 'GovernanceMetric'
    | 'SearchIndex'
    | 'CatalogAsset'
    | 'OntologyGraph'
    | 'AgentMemory';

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
    | 'EscalateAccessRequest'
    | 'ExecuteValidationRule'
    | 'TriggerRCA'
    | 'ProfileDataVolume'
    | 'ExecuteComplianceCheck'
    | 'TranslateNaturalPolicy'
    | 'RunScenarioSimulation'
    | 'GenerateSafetyNarrative'
    | 'ProvisionAccessRole'
    | 'CertifyAccessReview'
    | 'QueryGovernanceMetric'
    | 'ForecastMetricTrend'
    | 'ConfigureMetricAlert'
    | 'DiscoverCatalogAsset'
    | 'TuneSearchIndex'
    | 'FederateExternalCatalog'
    | 'QueryAgentMemory'
    | 'MapOntologySchema'
    | 'ExecuteHybridRetrieval';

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
    { id: 'obj-401', type: 'AccessRequest', name: 'Marketplace Access Request', schemaRefs: ['access_requests'] },
    { id: 'obj-501', type: 'DataAsset', name: 'Enterprise Data Asset', schemaRefs: ['sys_tables'] },
    { id: 'obj-601', type: 'QualityRule', name: 'Data Quality Expectation', schemaRefs: ['sys_rules'] },
    { id: 'obj-701', type: 'DataIncident', name: 'Data Quality Incident', schemaRefs: ['sys_incidents'] },
    { id: 'obj-801', type: 'PolicyDocument', name: 'Governance Policy Document', schemaRefs: ['sys_policies'] },
    { id: 'obj-901', type: 'ComplianceAudit', name: 'Compliance Audit Record', schemaRefs: ['sys_audits'] },
    { id: 'obj-1001', type: 'StudyProtocol', name: 'Clinical Study Protocol', schemaRefs: ['clinical_trials', 'protocols'] },
    { id: 'obj-1101', type: 'SimulationCohort', name: 'CGI Simulated Patient Cohort', schemaRefs: ['synthetic_patients'] },
    { id: 'obj-1201', type: 'UserIdentity', name: 'Enterprise User Identity', schemaRefs: ['sys_users'] },
    { id: 'obj-1301', type: 'AccessRole', name: 'Governance Access Role', schemaRefs: ['sys_roles'] },
    { id: 'obj-1401', type: 'GovernanceMetric', name: 'Governance & Quality Metric', schemaRefs: ['sys_metrics'] },
    { id: 'obj-1501', type: 'SearchIndex', name: 'Enterprise Search Index', schemaRefs: ['sys_search'] },
    { id: 'obj-1601', type: 'CatalogAsset', name: 'Federated Catalog Asset', schemaRefs: ['sys_catalog'] },
    { id: 'obj-1701', type: 'OntologyGraph', name: 'Semantic Knowledge Graph', schemaRefs: ['sys_ontology'] },
    { id: 'obj-1801', type: 'AgentMemory', name: 'Agent Interaction Memory', schemaRefs: ['sys_memory'] }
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
    },
    {
        id: 'action-execute-validation',
        type: 'ExecuteValidationRule',
        description: 'Runs data quality validation rules against a data asset.',
        boundObjectType: 'DataAsset',
        requiredPermissions: ['read:quality']
    },
    {
        id: 'action-trigger-rca',
        type: 'TriggerRCA',
        description: 'Initiates a Root Cause Analysis investigation for a specific data incident.',
        boundObjectType: 'DataIncident',
        requiredPermissions: ['write:incidents']
    },
    {
        id: 'action-profile-volume',
        type: 'ProfileDataVolume',
        description: 'Profiles the row counts, freshness, and volume heuristics of a data asset.',
        boundObjectType: 'DataAsset',
        requiredPermissions: ['read:observability']
    },
    {
        id: 'action-execute-compliance',
        type: 'ExecuteComplianceCheck',
        description: 'Verifies a data asset or subject against corporate data policies.',
        boundObjectType: 'PolicyDocument',
        requiredPermissions: ['read:policy']
    },
    {
        id: 'action-translate-policy',
        type: 'TranslateNaturalPolicy',
        description: 'Translates a natural language policy into executable governance rules.',
        boundObjectType: 'PolicyDocument',
        requiredPermissions: ['write:policy']
    },
    {
        id: 'action-run-scenario',
        type: 'RunScenarioSimulation',
        description: 'Executes a multi-arm scenario simulation on a synthetic or RWE cohort.',
        boundObjectType: 'SimulationCohort',
        requiredPermissions: ['execute:analytics']
    },
    {
        id: 'action-gen-safety',
        type: 'GenerateSafetyNarrative',
        description: 'Generates a regulatory-compliant safety narrative for a study protocol.',
        boundObjectType: 'StudyProtocol',
        requiredPermissions: ['read:clinical']
    },
    {
        id: 'action-provision-role',
        type: 'ProvisionAccessRole',
        description: 'Grants or syncs permissions for a specific access role to a user.',
        boundObjectType: 'AccessRole',
        requiredPermissions: ['write:access']
    },
    {
        id: 'action-certify-review',
        type: 'CertifyAccessReview',
        description: 'Completes an access certification audit for a user identity.',
        boundObjectType: 'UserIdentity',
        requiredPermissions: ['write:access']
    },
    {
        id: 'action-query-metric',
        type: 'QueryGovernanceMetric',
        description: 'Fetches historical or current status for a governance metric.',
        boundObjectType: 'GovernanceMetric',
        requiredPermissions: ['read:metrics']
    },
    {
        id: 'action-forecast-metric',
        type: 'ForecastMetricTrend',
        description: 'Predicts future trends for a governance metric based on historical vectors.',
        boundObjectType: 'GovernanceMetric',
        requiredPermissions: ['read:metrics']
    },
    {
        id: 'action-config-alert',
        type: 'ConfigureMetricAlert',
        description: 'Configures anomalies and threshold bounds for a governance metric.',
        boundObjectType: 'GovernanceMetric',
        requiredPermissions: ['write:metrics']
    },
    {
        id: 'action-discover-asset',
        type: 'DiscoverCatalogAsset',
        description: 'Crawls and discovers new assets within internal data lakes.',
        boundObjectType: 'CatalogAsset',
        requiredPermissions: ['read:catalog']
    },
    {
        id: 'action-tune-index',
        type: 'TuneSearchIndex',
        description: 'Tunes ranking weights and embeddings for semantic search.',
        boundObjectType: 'SearchIndex',
        requiredPermissions: ['write:search']
    },
    {
        id: 'action-federate-catalog',
        type: 'FederateExternalCatalog',
        description: 'Searches integrated external catalog sources via federation.',
        boundObjectType: 'CatalogAsset',
        requiredPermissions: ['read:catalog']
    },
    {
        id: 'action-query-memory',
        type: 'QueryAgentMemory',
        description: 'Searches through agent session history and tribal knowledge.',
        boundObjectType: 'AgentMemory',
        requiredPermissions: ['read:memory']
    },
    {
        id: 'action-map-ontology',
        type: 'MapOntologySchema',
        description: 'Generates relationships and semantic tags within a knowledge graph.',
        boundObjectType: 'OntologyGraph',
        requiredPermissions: ['write:ontology']
    },
    {
        id: 'action-hybrid-retrieval',
        type: 'ExecuteHybridRetrieval',
        description: 'Conducts a hybrid lexical and semantic search across the ontology framework.',
        boundObjectType: 'OntologyGraph',
        requiredPermissions: ['read:ontology']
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
