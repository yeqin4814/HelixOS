/**
 * Governance Ontology — Bounded Context
 *
 * Defines all semantic objects and actions related to data governance,
 * access management, compliance, quality, and policy enforcement.
 *
 * Split from the monolithic semantic-registry.ts (Finding F4).
 */

import type { OntologyObjectType, OntologyActionType, OntologyObject, OntologyAction } from './types';

// ─── Object Types ──────────────────────────────────────────────────────────────

export const GOVERNANCE_OBJECT_TYPES: OntologyObjectType[] = [
    'AccessRequest',
    'DataAsset',
    'QualityRule',
    'DataIncident',
    'PolicyDocument',
    'ComplianceAudit',
    'UserIdentity',
    'AccessRole',
    'GovernanceMetric',
    'PolicyGuard',
    'AuditTrail',
    'GovernanceAction',
];

// ─── Objects ───────────────────────────────────────────────────────────────────

export const GOVERNANCE_OBJECTS: OntologyObject[] = [
    { id: 'obj-401', type: 'AccessRequest', name: 'Marketplace Access Request', schemaRefs: ['access_requests'] },
    { id: 'obj-501', type: 'DataAsset', name: 'Enterprise Data Asset', schemaRefs: ['sys_tables'] },
    { id: 'obj-601', type: 'QualityRule', name: 'Data Quality Expectation', schemaRefs: ['sys_rules'] },
    { id: 'obj-701', type: 'DataIncident', name: 'Data Quality Incident', schemaRefs: ['sys_incidents'] },
    { id: 'obj-801', type: 'PolicyDocument', name: 'Governance Policy Document', schemaRefs: ['sys_policies'] },
    { id: 'obj-901', type: 'ComplianceAudit', name: 'Compliance Audit Record', schemaRefs: ['sys_audits'] },
    { id: 'obj-1201', type: 'UserIdentity', name: 'Enterprise User Identity', schemaRefs: ['sys_users'] },
    { id: 'obj-1301', type: 'AccessRole', name: 'Governance Access Role', schemaRefs: ['sys_roles'] },
    { id: 'obj-1401', type: 'GovernanceMetric', name: 'Governance & Quality Metric', schemaRefs: ['sys_metrics'] },
    { id: 'obj-3001', type: 'PolicyGuard', name: 'Commercial Spend Limit', schemaRefs: ['sys_governance_rules'] },
    { id: 'obj-3101', type: 'AuditTrail', name: 'Agent Executor Log', schemaRefs: ['sys_audit_logs'] },
];

// ─── Actions ───────────────────────────────────────────────────────────────────

export const GOVERNANCE_ACTIONS: OntologyAction[] = [
    { id: 'action-escalate-request', type: 'EscalateAccessRequest', description: 'Escalates an access request requiring manual intervention.', boundObjectType: 'AccessRequest', requiredPermissions: ['write:requests'] },
    { id: 'action-execute-validation', type: 'ExecuteValidationRule', description: 'Runs data quality validation rules against a data asset.', boundObjectType: 'DataAsset', requiredPermissions: ['read:quality'] },
    { id: 'action-trigger-rca', type: 'TriggerRCA', description: 'Initiates a Root Cause Analysis investigation for a data incident.', boundObjectType: 'DataIncident', requiredPermissions: ['write:incidents'] },
    { id: 'action-profile-volume', type: 'ProfileDataVolume', description: 'Profiles the row counts, freshness, and volume heuristics of a data asset.', boundObjectType: 'DataAsset', requiredPermissions: ['read:observability'] },
    { id: 'action-execute-compliance', type: 'ExecuteComplianceCheck', description: 'Verifies a data asset or subject against corporate data policies.', boundObjectType: 'PolicyDocument', requiredPermissions: ['read:policy'] },
    { id: 'action-translate-policy', type: 'TranslateNaturalPolicy', description: 'Translates a natural language policy into executable governance rules.', boundObjectType: 'PolicyDocument', requiredPermissions: ['write:policy'] },
    { id: 'action-provision-role', type: 'ProvisionAccessRole', description: 'Grants or syncs permissions for a specific access role.', boundObjectType: 'AccessRole', requiredPermissions: ['write:access'] },
    { id: 'action-certify-review', type: 'CertifyAccessReview', description: 'Completes an access certification audit for a user identity.', boundObjectType: 'UserIdentity', requiredPermissions: ['write:access'] },
    { id: 'action-query-metric', type: 'QueryGovernanceMetric', description: 'Fetches historical or current status for a governance metric.', boundObjectType: 'GovernanceMetric', requiredPermissions: ['read:metrics'] },
    { id: 'action-forecast-metric', type: 'ForecastMetricTrend', description: 'Predicts future trends for a governance metric.', boundObjectType: 'GovernanceMetric', requiredPermissions: ['read:metrics'] },
    { id: 'action-config-alert', type: 'ConfigureMetricAlert', description: 'Configures anomalies and threshold bounds for a governance metric.', boundObjectType: 'GovernanceMetric', requiredPermissions: ['write:metrics'] },
    { id: 'action-veto-governance', type: 'VetoGovernanceAction', description: 'Vetoes a pending agentic action before commitment.', boundObjectType: 'GovernanceAction', requiredPermissions: ['admin:governance'] },
    { id: 'action-revert-governance', type: 'RevertGovernanceAction', description: 'Reverts a previously executed action using compensation.', boundObjectType: 'GovernanceAction', requiredPermissions: ['admin:governance'] },
    { id: 'action-audit-activity', type: 'AuditAgentActivity', description: 'Generates a comprehensive audit trace of all agentic interactions.', boundObjectType: 'AuditTrail', requiredPermissions: ['read:governance'] },
    { id: 'action-enforce-policy', type: 'EnforcePolicyConstraint', description: 'Checks and enforces active policy guards against agentic intent.', boundObjectType: 'PolicyGuard', requiredPermissions: ['execute:governance'] },
];
