/**
 * Ontology Types — Shared Definitions
 *
 * Central type definitions shared across all bounded-context ontology files.
 * These are the structural contracts; concrete members are defined in each
 * context-specific ontology file.
 */
export type OntologyObjectType = 'PatientCohort' | 'HCP' | 'TherapeuticAsset' | 'StudyProtocol' | 'SimulationCohort' | 'ClinicalStudy' | 'ClinicalTrialPhase' | 'ClinicalEndpoint' | 'Biomarker' | 'AdverseEvent' | 'TTEBlueprint' | 'FfPAssessment' | 'ExclusionCriteria' | 'SimulationTwin' | 'EvidencePlan' | 'CanvasNode' | 'CanvasEdge' | 'DataProduct' | 'DataVendor' | 'DataSubscription' | 'LicenseContract' | 'MarketplaceUseCase' | 'VerifiableContract' | 'ProcurementPolicy' | 'LicenseToken' | 'PartnershipHub' | 'TANeed' | 'VendorEcosystem' | 'PayerEvidence' | 'ValueProposition' | 'FormularyImpact' | 'HCPInsight' | 'PrescriberBehavior' | 'MedicalStrategy' | 'AccessRequest' | 'DataAsset' | 'QualityRule' | 'DataIncident' | 'PolicyDocument' | 'ComplianceAudit' | 'UserIdentity' | 'AccessRole' | 'GovernanceMetric' | 'PolicyGuard' | 'AuditTrail' | 'GovernanceAction' | 'SearchIndex' | 'CatalogAsset' | 'OntologyGraph' | 'AgentMemory' | 'ModelBenchmark' | 'AgenticLeaderboard' | 'UnifiedBrain' | 'BusinessMetric';
export type OntologyActionType = 'ExecuteAnalyticalStencil' | 'CreateCohortDefinition' | 'DispatchFieldAlert' | 'RunScenarioSimulation' | 'GenerateSafetyNarrative' | 'NormalizeClinicalTerminology' | 'EvaluateFfP' | 'EmulateTargetTrial' | 'ExecuteCausalInference' | 'GenClinicalNarrative' | 'AuditTrialIntegrity' | 'IdentifyEvidenceGap' | 'ScenarioImpactTest' | 'CompareTwinTrajectories' | 'CalibrateTwinToRWE' | 'ProposeCanvasNode' | 'SyncCanvasState' | 'AutoExpandPlan' | 'AnalyzeTrialFeasibility' | 'AnalyzePTRS' | 'AnalyzeEnrollment' | 'AnalyzeSiteBurden' | 'AnalyzeProtocolDraft' | 'PredictAESignals' | 'AnalyzeDeviceUsability' | 'AnalyzePatientSentiment' | 'AnalyzeKOLImpact' | 'ClusterAdBoard' | 'SummarizeCongress' | 'DerivePayerValueProp' | 'AssessFormularyImpact' | 'ClusterHCPBehavior' | 'SyncMedicalStrategy' | 'GeneratePayerNarrative' | 'CalculateProductROI' | 'CompareMarketplaceOfferings' | 'ProvisionSubscriptionAccess' | 'VerifyVendorRisk' | 'MapProductToUseCase' | 'EstimateUseCaseValue' | 'RecommendUseCases' | 'NegotiateTermsAlpha' | 'SignVerifiableContract' | 'VerifyProvenance' | 'CalculatePartnershipScore' | 'InitiatePartnershipReview' | 'ScanLeadershipSentiment' | 'MapTADataNeeds' | 'TraceVendorEcosystem' | 'IdentifyCapabilityGap' | 'GenerateOutreachTemplate' | 'SuggestWorkshopAgenda' | 'SynchronizePartnershipIntelligence' | 'AnalyzeCommercialLaunch' | 'SimulateHospitalValue' | 'PredictDeviceMaintenance' | 'EscalateAccessRequest' | 'ExecuteValidationRule' | 'TriggerRCA' | 'ProfileDataVolume' | 'ExecuteComplianceCheck' | 'TranslateNaturalPolicy' | 'ProvisionAccessRole' | 'CertifyAccessReview' | 'QueryGovernanceMetric' | 'ForecastMetricTrend' | 'ConfigureMetricAlert' | 'VetoGovernanceAction' | 'RevertGovernanceAction' | 'AuditAgentActivity' | 'EnforcePolicyConstraint' | 'DiscoverCatalogAsset' | 'TuneSearchIndex' | 'FederateExternalCatalog' | 'QueryAgentMemory' | 'MapOntologySchema' | 'ExecuteHybridRetrieval' | 'BenchmarkModel' | 'SelectOptimalAgent' | 'RecommendModelByObjective' | 'QueryModelGuardrails' | 'GetModelLeaderboard' | 'CompareModelsByPerformance' | 'UpsertBrainNode' | 'SearchBrainMemory' | 'TraverseBrainGraph';
export interface OntologyObject {
    id: string;
    type: OntologyObjectType;
    name: string;
    schemaRefs: string[];
}
export interface OntologyAction {
    id: string;
    type: OntologyActionType;
    description: string;
    boundObjectType: OntologyObjectType;
    requiredPermissions: string[];
}
//# sourceMappingURL=types.d.ts.map