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
    | 'MedicalStrategy'
    | 'DataProduct'
    | 'DataVendor'
    | 'DataSubscription'
    | 'LicenseContract'
    | 'MarketplaceUseCase'
    | 'PolicyGuard'
    | 'AuditTrail'
    | 'GovernanceAction'
    | 'SimulationTwin'
    | 'EvidencePlan'
    | 'CanvasNode'
    | 'CanvasEdge'
    | 'VerifiableContract'
    | 'ProcurementPolicy'
    | 'LicenseToken'
    | 'DataVendor'
    | 'PartnershipHub'
    | 'TANeed'
    | 'VendorEcosystem'
    | 'ModelBenchmark'
    | 'AgenticLeaderboard';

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
    | 'GeneratePayerNarrative'
    | 'CalculateProductROI'
    | 'CompareMarketplaceOfferings'
    | 'ProvisionSubscriptionAccess'
    | 'VerifyVendorRisk'
    | 'MapProductToUseCase'
    | 'EstimateUseCaseValue'
    | 'RecommendUseCases'
    | 'VetoGovernanceAction'
    | 'RevertGovernanceAction'
    | 'AuditAgentActivity'
    | 'EnforcePolicyConstraint'
    | 'ScenarioImpactTest'
    | 'CompareTwinTrajectories'
    | 'CalibrateTwinToRWE'
    | 'ProposeCanvasNode'
    | 'SyncCanvasState'
    | 'AutoExpandPlan'
    | 'NegotiateTermsAlpha'
    | 'SignVerifiableContract'
    | 'VerifyProvenance'
    | 'CalculatePartnershipScore'
    | 'InitiatePartnershipReview'
    | 'ScanLeadershipSentiment'
    | 'MapTADataNeeds'
    | 'TraceVendorEcosystem'
    | 'IdentifyCapabilityGap'
    | 'BenchmarkModel'
    | 'SelectOptimalAgent'
    | 'GenerateOutreachTemplate'
    | 'SuggestWorkshopAgenda'
    | 'SynchronizePartnershipIntelligence'
    | 'RecommendModelByObjective'
    | 'QueryModelGuardrails'
    | 'GetModelLeaderboard'
    | 'CompareModelsByPerformance';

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
    { id: 'obj-2401', type: 'HCPInsight', name: 'Medical Insight Dashboard', schemaRefs: ['field_insights', 'medical_affairs'] },
    { id: 'obj-2501', type: 'DataProduct', name: 'AHA Annual Survey Insights', schemaRefs: ['marketplace_products'] },
    { id: 'obj-2601', type: 'DataVendor', name: 'American Hospital Association', schemaRefs: ['marketplace_vendors'] },
    { id: 'obj-2701', type: 'DataSubscription', name: 'Premium Analytics Subscription', schemaRefs: ['user_subscriptions'] },
    { id: 'obj-2801', type: 'MarketplaceUseCase', name: 'Oncology Drug Discovery', schemaRefs: ['marketplace_usecases'] },
    { id: 'obj-2901', type: 'MarketplaceUseCase', name: 'Patient Journey Mapping', schemaRefs: ['marketplace_usecases'] },
    { id: 'obj-3001', type: 'PolicyGuard', name: 'Commercial Spend Limit', schemaRefs: ['sys_governance_rules'] },
    { id: 'obj-3101', type: 'AuditTrail', name: 'Agent Executor Log', schemaRefs: ['sys_audit_logs'] },
    { id: 'obj-3201', type: 'SimulationTwin', name: 'Phase III Oncology Twin', schemaRefs: ['simulation_configs'] },
    { id: 'obj-3301', type: 'EvidencePlan', name: 'Oncology RWE Strategy 2026', schemaRefs: ['canvas_plans'] },
    { id: 'obj-3401', type: 'CanvasNode', name: 'Evidence Gap 01', schemaRefs: ['canvas_nodes'] },
    { id: 'obj-3501', type: 'VerifiableContract', name: 'Standard Data License 2.0', schemaRefs: ['sys_contracts'] },
    { id: 'obj-3601', type: 'ProcurementPolicy', name: 'R&D Budget Guard', schemaRefs: ['sys_procurement_rules'] },
    { id: 'obj-3701', type: 'DataVendor', name: 'National Oncology Registry (NOR)', schemaRefs: ['sys_vendor_registry'] },
    { id: 'obj-3801', type: 'PartnershipHub', name: 'Global RWD Partnership Board', schemaRefs: ['sys_partnership_states'] },
    { id: 'obj-3901', type: 'ModelBenchmark', name: 'Helix Clinical LLM Benchmark v1', schemaRefs: ['sys_model_metrics'] },
    { id: 'obj-4001', type: 'AgenticLeaderboard', name: 'Global RWD Research Leaderboard', schemaRefs: ['sys_agent_ranks'] }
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
    },
    {
        id: 'action-product-roi',
        type: 'CalculateProductROI',
        description: 'Projects the business value and ROI of a data product based on study alignment.',
        boundObjectType: 'DataProduct',
        requiredPermissions: ['read:commercial']
    },
    {
        id: 'action-compare-offerings',
        type: 'CompareMarketplaceOfferings',
        description: 'Compares multiple marketplace offerings based on quality, trust, and price.',
        boundObjectType: 'CatalogAsset',
        requiredPermissions: ['read:catalog']
    },
    {
        id: 'action-provision-sub',
        type: 'ProvisionSubscriptionAccess',
        description: 'Automates the technical provisioning of assets following a subscription event.',
        boundObjectType: 'DataSubscription',
        requiredPermissions: ['admin:marketplace']
    },
    {
        id: 'action-benchmark-model',
        type: 'BenchmarkModel',
        description: 'Runs standard and proprietary benchmarks against an AI model to evaluate capability.',
        boundObjectType: 'ModelBenchmark',
        requiredPermissions: ['write:ai_benchmarks']
    },
    {
        id: 'action-select-optimal-agent',
        type: 'SelectOptimalAgent',
        description: 'Dynamically selects the best model/agent pair for a specific semantic task pattern.',
        boundObjectType: 'AgenticLeaderboard',
        requiredPermissions: ['read:ai_benchmarks']
    },
    {
        id: 'action-vendor-risk',
        type: 'VerifyVendorRisk',
        description: 'Evaluates the compliance and security risk profile of a data vendor.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['read:governance']
    },
    {
        id: 'action-map-product-usecase',
        type: 'MapProductToUseCase',
        description: 'Analyzes the alignment between a data product and a specific business use case.',
        boundObjectType: 'DataProduct',
        requiredPermissions: ['read:commercial']
    },
    {
        id: 'action-estimate-usecase-value',
        type: 'EstimateUseCaseValue',
        description: 'Projects the financial or clinical value derived from successfully executing a use case.',
        boundObjectType: 'MarketplaceUseCase',
        requiredPermissions: ['read:commercial']
    },
    {
        id: 'action-recommend-usecases',
        type: 'RecommendUseCases',
        description: 'Suggests strategic business applications for a given set of data assets.',
        boundObjectType: 'DataAsset',
        requiredPermissions: ['read:commercial']
    },
    {
        id: 'action-veto-governance',
        type: 'VetoGovernanceAction',
        description: 'Vetoes a pending or scheduled agentic action before commitment.',
        boundObjectType: 'GovernanceAction',
        requiredPermissions: ['admin:governance']
    },
    {
        id: 'action-revert-governance',
        type: 'RevertGovernanceAction',
        description: 'Reverts a previously executed action using a compensation transaction.',
        boundObjectType: 'GovernanceAction',
        requiredPermissions: ['admin:governance']
    },
    {
        id: 'action-audit-activity',
        type: 'AuditAgentActivity',
        description: 'Generates a comprehensive audit trace of all agentic interactions.',
        boundObjectType: 'AuditTrail',
        requiredPermissions: ['read:governance']
    },
    {
        id: 'action-enforce-policy',
        type: 'EnforcePolicyConstraint',
        description: 'Checks and enforces active policy guards against agentic intent.',
        boundObjectType: 'PolicyGuard',
        requiredPermissions: ['execute:governance']
    },
    {
        id: 'action-scenario-test',
        type: 'ScenarioImpactTest',
        description: 'Runs a specific "What-if" scenario against a digital twin to project outcomes.',
        boundObjectType: 'SimulationTwin',
        requiredPermissions: ['execute:analytics']
    },
    {
        id: 'action-compare-twins',
        type: 'CompareTwinTrajectories',
        description: 'Compares the projected outcomes of multiple simulation configurations.',
        boundObjectType: 'SimulationTwin',
        requiredPermissions: ['read:analytics']
    },
    {
        id: 'action-calibrate-twin',
        type: 'CalibrateTwinToRWE',
        description: 'Adjusts digital twin parameters to align with longitudinal RWE patterns.',
        boundObjectType: 'SimulationTwin',
        requiredPermissions: ['write:analytics']
    },
    {
        id: 'action-propose-node',
        type: 'ProposeCanvasNode',
        description: 'Suggests a new discovery or protocol node on the collaborative canvas.',
        boundObjectType: 'CanvasNode',
        requiredPermissions: ['write:collaboration']
    },
    {
        id: 'action-sync-canvas',
        type: 'SyncCanvasState',
        description: 'Synchronizes the spatial and semantic state of the shared research canvas.',
        boundObjectType: 'EvidencePlan',
        requiredPermissions: ['read:collaboration']
    },
    {
        id: 'action-auto-expand',
        type: 'AutoExpandPlan',
        description: 'Automatically generates sub-nodes and protocol details for an existing evidence plan.',
        boundObjectType: 'EvidencePlan',
        requiredPermissions: ['write:collaboration']
    },
    {
        id: 'action-negotiate-terms',
        type: 'NegotiateTermsAlpha',
        description: 'Initiates autonomous agent negotiation for data licensing terms.',
        boundObjectType: 'VerifiableContract',
        requiredPermissions: ['execute:commercial']
    },
    {
        id: 'action-sign-contract',
        type: 'SignVerifiableContract',
        description: 'Digitally signs and executes a semantic data license contract.',
        boundObjectType: 'VerifiableContract',
        requiredPermissions: ['execute:commercial']
    },
    {
        id: 'action-verify-provenance',
        type: 'VerifyProvenance',
        description: 'Traces the cryptographic origin and usage rights of a data asset.',
        boundObjectType: 'DataAsset',
        requiredPermissions: ['read:governance']
    },
    {
        id: 'action-calculate-partnership-score',
        type: 'CalculatePartnershipScore',
        description: 'Computes a multi-dimensional health score for a data vendor using the Radar framework.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['read:management']
    },
    {
        id: 'action-initiate-partnership-review',
        type: 'InitiatePartnershipReview',
        description: 'Triggers a formal collaborative review loop for an underperforming data partnership.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['write:management']
    },
    {
        id: 'action-scan-leadership-sentiment',
        type: 'ScanLeadershipSentiment',
        description: 'Uses NLP to analyze internal documents and meeting notes to derive leadership support scores for a vendor.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['read:management']
    },
    {
        id: 'action-map-ta-needs',
        type: 'MapTADataNeeds',
        description: 'Cross-references Therapeutic Area data requirements with available vendor portfolios to identify alignment.',
        boundObjectType: 'TANeed',
        requiredPermissions: ['read:management']
    },
    {
        id: 'action-trace-ecosystem',
        type: 'TraceVendorEcosystem',
        description: 'Graphs a vendor\'s strategic partnerships, resellers, and technology providers (e.g., tokenization partners).',
        boundObjectType: 'VendorEcosystem',
        requiredPermissions: ['read:management']
    },
    {
        id: 'action-identify-gap',
        type: 'IdentifyCapabilityGap',
        description: 'Identifies missing vendor capabilities such as NLP, multimodal processing, or standardized tokenization.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['read:management']
    },
    {
        id: 'action-generate-outreach',
        type: 'GenerateOutreachTemplate',
        description: 'Generates a tailored outreach email or message based on vendor risk profile and TA data needs.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['write:management']
    },
    {
        id: 'action-suggest-workshop',
        type: 'SuggestWorkshopAgenda',
        description: 'Suggests a workshop agenda and list of stakeholders to address capability gaps with a vendor.',
        boundObjectType: 'DataVendor',
        requiredPermissions: ['write:management']
    },
    {
        id: 'action-sync-partnership-intel',
        type: 'SynchronizePartnershipIntelligence',
        description: 'Aggregates readiness scores, TA needs, and sentiment into a unified executive memorandum.',
        boundObjectType: 'PartnershipHub',
        requiredPermissions: ['read:management']
    },
    {
        id: 'action-recommend-model-objective',
        type: 'RecommendModelByObjective',
        description: 'Recommends technical models based on specific R&D or Commercial objectives.',
        boundObjectType: 'AgenticLeaderboard',
        requiredPermissions: ['read:ai_benchmarks']
    },
    {
        id: 'action-query-model-guardrails',
        type: 'QueryModelGuardrails',
        description: 'Queries the clinical safety and privacy guardrails for a specific model.',
        boundObjectType: 'ModelBenchmark',
        requiredPermissions: ['read:ai_benchmarks']
    },
    {
        id: 'action-get-model-leaderboard',
        type: 'GetModelLeaderboard',
        description: 'Fetches the current leaderboard of all registered AI models.',
        boundObjectType: 'AgenticLeaderboard',
        requiredPermissions: ['read:ai_benchmarks']
    },
    {
        id: 'action-compare-models',
        type: 'CompareModelsByPerformance',
        description: 'Generates a side-by-side performance matrix for a set of AI models.',
        boundObjectType: 'ModelBenchmark',
        requiredPermissions: ['read:ai_benchmarks']
    }
];



// Context helper for the Orchestrator
export function getOntologyContextByDomain(_zone: FunctionalZone | 'Global') {
    // In reality, this filters the graph by the namespace/domain tagging.
    return {
        availableObjects: SEMANTIC_OBJECTS,
        availableActions: SEMANTIC_ACTIONS
    };
}
