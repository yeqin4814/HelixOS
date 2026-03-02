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
    | 'AgentMemory'
    | 'ClinicalStudy'
    | 'ClinicalTrialPhase'
    | 'ClinicalEndpoint'
    | 'Biomarker'
    | 'AdverseEvent'
    | 'TTEBlueprint'
    | 'FfPAssessment'
    | 'ExclusionCriteria'
    | 'PayerEvidence'
    | 'ValueProposition'
    | 'FormularyImpact'
    | 'HCPInsight'
    | 'PrescriberBehavior'
    | 'MedicalStrategy';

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
    | 'ExecuteHybridRetrieval'
    | 'NormalizeClinicalTerminology'
    | 'EvaluateFfP'
    | 'EmulateTargetTrial'
    | 'ExecuteCausalInference'
    | 'GenClinicalNarrative'
    | 'AuditTrialIntegrity'
    | 'IdentifyEvidenceGap'
    | 'DerivePayerValueProp'
    | 'AssessFormularyImpact'
    | 'ClusterHCPBehavior'
    | 'SyncMedicalStrategy'
    | 'GeneratePayerNarrative';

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
    { id: 'obj-1801', type: 'AgentMemory', name: 'Agent Interaction Memory', schemaRefs: ['sys_memory'] },
    { id: 'obj-1901', type: 'ClinicalStudy', name: 'RWE Study Protocol', schemaRefs: ['clinical_trials', 'protocols'] },
    { id: 'obj-2001', type: 'TTEBlueprint', name: 'Target Trial Emulation Blueprint', schemaRefs: ['tte_configs'] },
    { id: 'obj-2101', type: 'Biomarker', name: 'Precision Medicine Biomarker', schemaRefs: ['genomics', 'proteomics'] },
    { id: 'obj-2201', type: 'PayerEvidence', name: 'Payer Value Dossier', schemaRefs: ['health_economics', 'outcomes'] },
    { id: 'obj-2301', type: 'ValueProposition', name: 'Health Economic Value Prop', schemaRefs: ['economic_models'] },
    { id: 'obj-2401', type: 'HCPInsight', name: 'Medical Insight Dashboard', schemaRefs: ['field_insights', 'medical_affairs'] }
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
    },
    {
        id: 'action-eval-ffp',
        type: 'EvaluateFfP',
        description: 'Evaluates a data source for Fit-for-Purpose (FfP) status using SPIFD framework.',
        boundObjectType: 'FfPAssessment',
        requiredPermissions: ['read:clinical']
    },
    {
        id: 'action-emulate-tte',
        type: 'EmulateTargetTrial',
        description: 'Maps raw RWD to a Target Trial Emulation (TTE) blueprint.',
        boundObjectType: 'TTEBlueprint',
        requiredPermissions: ['execute:analytics']
    },
    {
        id: 'action-causal-inference',
        type: 'ExecuteCausalInference',
        description: 'Executes causal inference methods (IPTW/PSM) on unified cohorts.',
        boundObjectType: 'ClinicalStudy',
        requiredPermissions: ['execute:analytics']
    },
    {
        id: 'action-clinical-narrative',
        type: 'GenClinicalNarrative',
        description: 'Generates CSR or publication-ready narratives from study results.',
        boundObjectType: 'ClinicalStudy',
        requiredPermissions: ['read:clinical']
    },
    {
        id: 'action-payer-value',
        type: 'DerivePayerValueProp',
        description: 'Synthesizes RWE results into a Payer-specific Value Proposition.',
        boundObjectType: 'ValueProposition',
        requiredPermissions: ['read:market_access']
    },
    {
        id: 'action-hcp-behavior',
        type: 'ClusterHCPBehavior',
        description: 'Clusters HCP behaviors based on evidence reaction and prescribing patterns.',
        boundObjectType: 'PrescriberBehavior',
        requiredPermissions: ['read:medical_affairs']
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
