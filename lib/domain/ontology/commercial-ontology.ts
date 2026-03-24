/**
 * Commercial Ontology — Bounded Context
 *
 * Defines all semantic objects and actions related to marketplace,
 * data products, partnerships, subscriptions, and commercial analytics.
 *
 * Split from the monolithic semantic-registry.ts (Finding F4).
 */

import type { OntologyObjectType, OntologyActionType, OntologyObject, OntologyAction } from './types';

// ─── Object Types ──────────────────────────────────────────────────────────────

export const COMMERCIAL_OBJECT_TYPES: OntologyObjectType[] = [
    'DataProduct',
    'DataVendor',
    'DataSubscription',
    'LicenseContract',
    'MarketplaceUseCase',
    'VerifiableContract',
    'ProcurementPolicy',
    'LicenseToken',
    'PartnershipHub',
    'TANeed',
    'VendorEcosystem',
    'PayerEvidence',
    'ValueProposition',
    'FormularyImpact',
    'HCPInsight',
    'PrescriberBehavior',
    'MedicalStrategy',
];

// ─── Objects ───────────────────────────────────────────────────────────────────

export const COMMERCIAL_OBJECTS: OntologyObject[] = [
    { id: 'obj-2201', type: 'PayerEvidence', name: 'Payer Value Dossier', schemaRefs: ['health_economics', 'outcomes'] },
    { id: 'obj-2301', type: 'ValueProposition', name: 'Health Economic Value Prop', schemaRefs: ['economic_models'] },
    { id: 'obj-2401', type: 'HCPInsight', name: 'Medical Insight Dashboard', schemaRefs: ['field_insights', 'medical_affairs'] },
    { id: 'obj-2501', type: 'DataProduct', name: 'AHA Annual Survey Insights', schemaRefs: ['marketplace_products'] },
    { id: 'obj-2601', type: 'DataVendor', name: 'American Hospital Association', schemaRefs: ['marketplace_vendors'] },
    { id: 'obj-2701', type: 'DataSubscription', name: 'Premium Analytics Subscription', schemaRefs: ['user_subscriptions'] },
    { id: 'obj-2801', type: 'MarketplaceUseCase', name: 'Oncology Drug Discovery', schemaRefs: ['marketplace_usecases'] },
    { id: 'obj-2901', type: 'MarketplaceUseCase', name: 'Patient Journey Mapping', schemaRefs: ['marketplace_usecases'] },
    { id: 'obj-3501', type: 'VerifiableContract', name: 'Standard Data License 2.0', schemaRefs: ['sys_contracts'] },
    { id: 'obj-3601', type: 'ProcurementPolicy', name: 'R&D Budget Guard', schemaRefs: ['sys_procurement_rules'] },
    { id: 'obj-3701', type: 'DataVendor', name: 'National Oncology Registry (NOR)', schemaRefs: ['sys_vendor_registry'] },
    { id: 'obj-3801', type: 'PartnershipHub', name: 'Global RWD Partnership Board', schemaRefs: ['sys_partnership_states'] },
];

// ─── Actions ───────────────────────────────────────────────────────────────────

export const COMMERCIAL_ACTIONS: OntologyAction[] = [
    { id: 'action-payer-value', type: 'DerivePayerValueProp', description: 'Synthesizes RWE results into a Payer-specific Value Proposition.', boundObjectType: 'ValueProposition', requiredPermissions: ['read:market_access'] },
    { id: 'action-hcp-behavior', type: 'ClusterHCPBehavior', description: 'Clusters HCP behaviors based on evidence reaction and prescribing patterns.', boundObjectType: 'PrescriberBehavior', requiredPermissions: ['read:medical_affairs'] },
    { id: 'action-product-roi', type: 'CalculateProductROI', description: 'Projects the business value and ROI of a data product.', boundObjectType: 'DataProduct', requiredPermissions: ['read:commercial'] },
    { id: 'action-compare-offerings', type: 'CompareMarketplaceOfferings', description: 'Compares multiple marketplace offerings based on quality, trust, and price.', boundObjectType: 'CatalogAsset', requiredPermissions: ['read:catalog'] },
    { id: 'action-provision-sub', type: 'ProvisionSubscriptionAccess', description: 'Automates the technical provisioning of assets following a subscription event.', boundObjectType: 'DataSubscription', requiredPermissions: ['admin:marketplace'] },
    { id: 'action-vendor-risk', type: 'VerifyVendorRisk', description: 'Evaluates the compliance and security risk profile of a data vendor.', boundObjectType: 'DataVendor', requiredPermissions: ['read:governance'] },
    { id: 'action-map-product-usecase', type: 'MapProductToUseCase', description: 'Analyzes the alignment between a data product and a specific business use case.', boundObjectType: 'DataProduct', requiredPermissions: ['read:commercial'] },
    { id: 'action-estimate-usecase-value', type: 'EstimateUseCaseValue', description: 'Projects the financial or clinical value derived from a use case.', boundObjectType: 'MarketplaceUseCase', requiredPermissions: ['read:commercial'] },
    { id: 'action-recommend-usecases', type: 'RecommendUseCases', description: 'Suggests strategic business applications for a given set of data assets.', boundObjectType: 'DataAsset', requiredPermissions: ['read:commercial'] },
    { id: 'action-negotiate-terms', type: 'NegotiateTermsAlpha', description: 'Initiates autonomous agent negotiation for data licensing terms.', boundObjectType: 'VerifiableContract', requiredPermissions: ['execute:commercial'] },
    { id: 'action-sign-contract', type: 'SignVerifiableContract', description: 'Digitally signs and executes a semantic data license contract.', boundObjectType: 'VerifiableContract', requiredPermissions: ['execute:commercial'] },
    { id: 'action-verify-provenance', type: 'VerifyProvenance', description: 'Traces the cryptographic origin and usage rights of a data asset.', boundObjectType: 'DataAsset', requiredPermissions: ['read:governance'] },
    { id: 'action-calculate-partnership-score', type: 'CalculatePartnershipScore', description: 'Computes a multi-dimensional health score for a data vendor.', boundObjectType: 'DataVendor', requiredPermissions: ['read:management'] },
    { id: 'action-initiate-partnership-review', type: 'InitiatePartnershipReview', description: 'Triggers a formal review loop for an underperforming data partnership.', boundObjectType: 'DataVendor', requiredPermissions: ['write:management'] },
    { id: 'action-scan-leadership-sentiment', type: 'ScanLeadershipSentiment', description: 'Uses NLP to analyze internal documents and derive leadership support scores.', boundObjectType: 'DataVendor', requiredPermissions: ['read:management'] },
    { id: 'action-map-ta-needs', type: 'MapTADataNeeds', description: 'Cross-references TA data requirements with vendor portfolios.', boundObjectType: 'TANeed', requiredPermissions: ['read:management'] },
    { id: 'action-trace-ecosystem', type: 'TraceVendorEcosystem', description: "Graphs a vendor's strategic partnerships, resellers, and technology providers.", boundObjectType: 'VendorEcosystem', requiredPermissions: ['read:management'] },
    { id: 'action-identify-gap', type: 'IdentifyCapabilityGap', description: 'Identifies missing vendor capabilities.', boundObjectType: 'DataVendor', requiredPermissions: ['read:management'] },
    { id: 'action-generate-outreach', type: 'GenerateOutreachTemplate', description: 'Generates a tailored outreach template based on vendor risk profile.', boundObjectType: 'DataVendor', requiredPermissions: ['write:management'] },
    { id: 'action-suggest-workshop', type: 'SuggestWorkshopAgenda', description: 'Suggests a workshop agenda to address capability gaps with a vendor.', boundObjectType: 'DataVendor', requiredPermissions: ['write:management'] },
    { id: 'action-sync-partnership-intel', type: 'SynchronizePartnershipIntelligence', description: 'Aggregates readiness scores, TA needs, and sentiment into a unified executive memorandum.', boundObjectType: 'PartnershipHub', requiredPermissions: ['read:management'] },
    { id: 'action-analyze-commercial-launch', type: 'AnalyzeCommercialLaunch', description: 'Analyzes competitor launch curves, pricing elasticity, and early off-label usage.', boundObjectType: 'ClinicalStudy', requiredPermissions: ['read:commercial'] },
    { id: 'action-formulated-impact', type: 'AssessFormularyImpact', description: 'Predicts market share shifts from payer formulary changes.', boundObjectType: 'PayerEvidence', requiredPermissions: ['read:market_access'] },
    { id: 'action-sync-medical-strategy', type: 'SyncMedicalStrategy', description: 'Synchronizes medical strategy across field teams.', boundObjectType: 'MedicalStrategy', requiredPermissions: ['read:medical_affairs'] },
    { id: 'action-generate-payer-narrative', type: 'GeneratePayerNarrative', description: 'Generates a payer-ready narrative from clinical evidence.', boundObjectType: 'PayerEvidence', requiredPermissions: ['read:market_access'] },
    { id: 'action-simulate-hospital-value', type: 'SimulateHospitalValue', description: 'Simulates clinical and economic impact of a new device on a hospital budget.', boundObjectType: 'PayerEvidence', requiredPermissions: ['read:market_access'] },
    { id: 'action-predict-device-maintenance', type: 'PredictDeviceMaintenance', description: 'Utilizes IoT logs to predict hardware failure and downtime.', boundObjectType: 'DataProduct', requiredPermissions: ['read:commercial'] },
];
