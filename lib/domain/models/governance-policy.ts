/**
 * Governance Policy Model with Versioning & Multi-Tenant Support (Plan 06-02)
 * 
 * Represents an organization's governance policies with optional workspace-level overrides.
 * Supports policy versioning for audit trail and rollback capability.
 */

export type AccessLevel = 'internal' | 'restricted' | 'public';
export type AuditDepth = 'basic' | 'full' | 'forensic';
export type EvidenceClassification = 'public' | 'internal' | 'confidential';

export interface GovernancePolicyRules {
  retention_days?: number;              // How long to retain audit logs
  access_level?: AccessLevel;           // Access restriction level
  audit_depth?: AuditDepth;             // Audit logging depth
  require_mfa?: boolean;                // Require multi-factor auth
  evidence_classification?: EvidenceClassification;
  [key: string]: any;                   // Allow extensibility
}

export interface GovernancePolicy {
  id: string;
  organization_id: string;              // MULTI-TENANT: Required
  workspace_id?: string;                // MULTI-TENANT: Optional (workspace override)
  rules: GovernancePolicyRules;
  version: number;                      // Versioning for audit trail
  created_by: string;                   // Who created/updated this policy
  created_at: Date;
  updated_at?: Date;
}

/**
 * GovernancePolicyModel: Enforces business rules and validation
 */
export class GovernancePolicyModel implements GovernancePolicy {
  id: string;
  organization_id: string;
  workspace_id?: string;
  rules: GovernancePolicyRules;
  version: number;
  created_by: string;
  created_at: Date;
  updated_at?: Date;

  constructor(data: Partial<GovernancePolicy>) {
    // Validate required fields
    if (!data.id) throw new Error('id is required');
    if (!data.organization_id) throw new Error('organization_id is required');
    if (!data.rules) throw new Error('rules is required');
    if (!data.created_by) throw new Error('created_by is required');

    // Validate rules
    if (data.rules.retention_days !== undefined && data.rules.retention_days < 0) {
      throw new Error('retention_days must be >= 0');
    }

    // Assign properties
    this.id = data.id;
    this.organization_id = data.organization_id;
    this.workspace_id = data.workspace_id;
    this.rules = data.rules;
    this.version = data.version || 1;
    this.created_by = data.created_by;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at;
  }

  /**
   * Create a new version of this policy with updated rules
   */
  createNewVersion(updates: Partial<GovernancePolicyRules>, createdBy: string): GovernancePolicyModel {
    return new GovernancePolicyModel({
      id: this.id,
      organization_id: this.organization_id,
      workspace_id: this.workspace_id,
      rules: { ...this.rules, ...updates },
      version: this.version + 1,
      created_by: createdBy,
      created_at: new Date(),
    });
  }
}
