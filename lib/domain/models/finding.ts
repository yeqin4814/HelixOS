/**
 * Finding Model with Multi-Tenant Support (Plan 06-01)
 * 
 * Represents a finding (synthesis result) scoped to an organization and optionally a workspace.
 * Each finding belongs to exactly one organization (organization_id).
 * Findings can optionally be scoped to a workspace within the organization.
 */

export interface Finding {
  id: string;
  evidenceIds: string[];
  title?: string;
  summary?: string;
  organization_id: string; // MULTI-TENANT: Required FK to organization
  workspace_id?: string;   // MULTI-TENANT: Optional FK to workspace
  created_at: Date;
  updated_at: Date;
  metadata?: Record<string, any>;
}

/**
 * FindingModel: Enforces business rules and validation
 */
export class FindingModel implements Finding {
  id: string;
  evidenceIds: string[];
  title?: string;
  summary?: string;
  organization_id: string;
  workspace_id?: string;
  created_at: Date;
  updated_at: Date;
  metadata?: Record<string, any>;

  constructor(data: Partial<Finding>) {
    // Validate required fields
    if (!data.id) throw new Error('id is required');
    if (!data.evidenceIds || data.evidenceIds.length === 0) {
      throw new Error('evidenceIds is required (at least one evidence)');
    }
    if (!data.organization_id) throw new Error('organization_id is required');

    // Assign properties
    this.id = data.id;
    this.evidenceIds = data.evidenceIds;
    this.title = data.title;
    this.summary = data.summary;
    this.organization_id = data.organization_id;
    this.workspace_id = data.workspace_id; // Optional
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
    this.metadata = data.metadata;
  }
}
