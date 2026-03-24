/**
 * Clinical Ontology — Bounded Context
 *
 * Defines all semantic objects and actions related to clinical operations,
 * evidence generation, and medical affairs within Helix OS.
 *
 * Split from the monolithic semantic-registry.ts (Finding F4).
 */

import type { OntologyObjectType, OntologyActionType, OntologyObject, OntologyAction } from './types';

// ─── Object Types ──────────────────────────────────────────────────────────────

export const CLINICAL_OBJECT_TYPES: OntologyObjectType[] = [
    'PatientCohort',
    'HCP',
    'TherapeuticAsset',
    'StudyProtocol',
    'SimulationCohort',
    'ClinicalStudy',
    'ClinicalTrialPhase',
    'ClinicalEndpoint',
    'Biomarker',
    'AdverseEvent',
    'TTEBlueprint',
    'FfPAssessment',
    'ExclusionCriteria',
    'SimulationTwin',
    'EvidencePlan',
    'CanvasNode',
    'CanvasEdge',
];

// ─── Objects ───────────────────────────────────────────────────────────────────

export const CLINICAL_OBJECTS: OntologyObject[] = [
    { id: 'obj-101', type: 'PatientCohort', name: 'Real-World Patient Population', schemaRefs: ['fact_claims', 'dim_patient'] },
    { id: 'obj-201', type: 'HCP', name: 'Prescribing Physician', schemaRefs: ['dim_provider', 'fact_rx'] },
    { id: 'obj-301', type: 'TherapeuticAsset', name: 'Marketed Drug', schemaRefs: ['dim_product'] },
    { id: 'obj-1001', type: 'StudyProtocol', name: 'Clinical Study Protocol', schemaRefs: ['clinical_trials', 'protocols'] },
    { id: 'obj-1101', type: 'SimulationCohort', name: 'CGI Simulated Patient Cohort', schemaRefs: ['synthetic_patients'] },
    { id: 'obj-1901', type: 'ClinicalStudy', name: 'RWE Study Protocol', schemaRefs: ['clinical_trials', 'protocols'] },
    { id: 'obj-2001', type: 'TTEBlueprint', name: 'Target Trial Emulation Blueprint', schemaRefs: ['tte_configs'] },
    { id: 'obj-2101', type: 'Biomarker', name: 'Precision Medicine Biomarker', schemaRefs: ['genomics', 'proteomics'] },
    { id: 'obj-3201', type: 'SimulationTwin', name: 'Phase III Oncology Twin', schemaRefs: ['simulation_configs'] },
    { id: 'obj-3301', type: 'EvidencePlan', name: 'Oncology RWE Strategy 2026', schemaRefs: ['canvas_plans'] },
    { id: 'obj-3401', type: 'CanvasNode', name: 'Evidence Gap 01', schemaRefs: ['canvas_nodes'] },
];

// ─── Actions ───────────────────────────────────────────────────────────────────

export const CLINICAL_ACTIONS: OntologyAction[] = [
    { id: 'action-execute-stencil', type: 'ExecuteAnalyticalStencil', description: 'Runs a formally defined business stencil against a bound object.', boundObjectType: 'PatientCohort', requiredPermissions: ['read:rwd'] },
    { id: 'action-dispatch-alert', type: 'DispatchFieldAlert', description: 'Sends a targeted notification to a commercial or medical field team regarding an HCP.', boundObjectType: 'HCP', requiredPermissions: ['write:alerts'] },
    { id: 'action-run-scenario', type: 'RunScenarioSimulation', description: 'Executes a multi-arm scenario simulation on a synthetic or RWE cohort.', boundObjectType: 'SimulationCohort', requiredPermissions: ['execute:analytics'] },
    { id: 'action-gen-safety', type: 'GenerateSafetyNarrative', description: 'Generates a regulatory-compliant safety narrative for a study protocol.', boundObjectType: 'StudyProtocol', requiredPermissions: ['read:clinical'] },
    { id: 'action-eval-ffp', type: 'EvaluateFfP', description: 'Evaluates a data source for Fit-for-Purpose (FfP) status using SPIFD framework.', boundObjectType: 'FfPAssessment', requiredPermissions: ['read:clinical'] },
    { id: 'action-emulate-tte', type: 'EmulateTargetTrial', description: 'Maps raw RWD to a Target Trial Emulation (TTE) blueprint.', boundObjectType: 'TTEBlueprint', requiredPermissions: ['execute:analytics'] },
    { id: 'action-causal-inference', type: 'ExecuteCausalInference', description: 'Executes causal inference methods (IPTW/PSM) on unified cohorts.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['execute:analytics'] },
    { id: 'action-clinical-narrative', type: 'GenClinicalNarrative', description: 'Generates CSR or publication-ready narratives from study results.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-scenario-test', type: 'ScenarioImpactTest', description: 'Runs a specific "What-if" scenario against a digital twin to project outcomes.', boundObjectType: 'SimulationTwin', requiredPermissions: ['execute:analytics'] },
    { id: 'action-compare-twins', type: 'CompareTwinTrajectories', description: 'Compares the projected outcomes of multiple simulation configurations.', boundObjectType: 'SimulationTwin', requiredPermissions: ['read:analytics'] },
    { id: 'action-calibrate-twin', type: 'CalibrateTwinToRWE', description: 'Adjusts digital twin parameters to align with longitudinal RWE patterns.', boundObjectType: 'SimulationTwin', requiredPermissions: ['write:analytics'] },
    { id: 'action-propose-node', type: 'ProposeCanvasNode', description: 'Suggests a new discovery or protocol node on the collaborative canvas.', boundObjectType: 'CanvasNode', requiredPermissions: ['write:collaboration'] },
    { id: 'action-sync-canvas', type: 'SyncCanvasState', description: 'Synchronizes the spatial and semantic state of the shared research canvas.', boundObjectType: 'EvidencePlan', requiredPermissions: ['read:collaboration'] },
    { id: 'action-auto-expand', type: 'AutoExpandPlan', description: 'Automatically generates sub-nodes and protocol details for an existing evidence plan.', boundObjectType: 'EvidencePlan', requiredPermissions: ['write:collaboration'] },
    { id: 'action-normalize-clinical', type: 'NormalizeClinicalTerminology', description: 'Normalizes raw clinical text into standardized medical ontologies.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-trial-feasibility', type: 'AnalyzeTrialFeasibility', description: 'Analyzes raw EHR and claims data to identify geographic clusters of target patients.', boundObjectType: 'PatientCohort', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-ptrs', type: 'AnalyzePTRS', description: 'Computes probability of Technical & Regulatory success based on historical FDA metrics.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-enrollment', type: 'AnalyzeEnrollment', description: 'Utilizes SORM and ML to non-linearly project trial delays and flag at-risk sites.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-site-burden', type: 'AnalyzeSiteBurden', description: 'Parses draft clinical protocols to estimate staff hours and procedure complexities.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-protocol-draft', type: 'AnalyzeProtocolDraft', description: 'NLP scan of draft protocols against regulatory guidelines.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-predict-ae-signals', type: 'PredictAESignals', description: 'Ingests live EDC data to statistically predict Adverse Event clusters.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-device-usability', type: 'AnalyzeDeviceUsability', description: 'Analyzes user feedback from preclinical trials for device usability flaws.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:clinical'] },
    { id: 'action-analyze-patient-sentiment', type: 'AnalyzePatientSentiment', description: 'Distills qualitative chatter to discover quality-of-life insights.', boundObjectType: 'PatientCohort', requiredPermissions: ['read:medical_affairs'] },
    { id: 'action-analyze-kol-impact', type: 'AnalyzeKOLImpact', description: 'Correlates MSL engagement volume against real qualitative shifts.', boundObjectType: 'HCPInsight', requiredPermissions: ['read:medical_affairs'] },
    { id: 'action-cluster-ad-board', type: 'ClusterAdBoard', description: 'Auto-transcribes and clusters advisory board transcripts into strategic action items.', boundObjectType: 'HCPInsight', requiredPermissions: ['read:medical_affairs'] },
    { id: 'action-summarize-congress', type: 'SummarizeCongress', description: 'Analyzes publications/posters from specific congress to detect paradigm shifts.', boundObjectType: 'DataProduct', requiredPermissions: ['read:medical_affairs'] },
];
