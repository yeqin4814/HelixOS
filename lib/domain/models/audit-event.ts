/**
 * Audit Event Model with Multi-Tenant Support (Plan 06-03)
 * 
 * Represents an audit event scoped to an organization and optionally a workspace.
 * Events are immutable, append-only, with cryptographic hash for forensics.
 */

export type ActionCategory = 'governance' | 'access' | 'evidence' | 'finding' | 'policy' | 'admin';

export interface AuditEvent {
  id: string;
  organization_id: string;              // MULTI-TENANT: Required
  workspace_id?: string;                // MULTI-TENANT: Optional
  action: string;
  action_category?: ActionCategory;
  actor_id: string;
  actor_role?: string;
  resource_id?: string;
  resource_type?: string;
  metadata?: Record<string, any>;
  audit_trail_hash: string;             // SHA-256 hash for forensics
  previous_hash?: string;               // Chain hash for tamper detection
  timestamp: Date;
  created_at: Date;
}

/**
 * AuditEventModel: Enforces immutability and business rules
 */
export class AuditEventModel implements AuditEvent {
  id: string;
  organization_id: string;
  workspace_id?: string;
  action: string;
  action_category?: ActionCategory;
  actor_id: string;
  actor_role?: string;
  resource_id?: string;
  resource_type?: string;
  metadata?: Record<string, any>;
  audit_trail_hash: string;
  previous_hash?: string;
  timestamp: Date;
  created_at: Date;

  constructor(data: Partial<AuditEvent>) {
    // Validate required fields
    if (!data.id) throw new Error('id is required');
    if (!data.organization_id) throw new Error('organization_id is required');
    if (!data.actor_id) throw new Error('actor_id is required');
    if (!data.action) throw new Error('action is required');
    if (!data.timestamp) throw new Error('timestamp is required');
    if (!data.audit_trail_hash) throw new Error('audit_trail_hash is required');

    // Assign properties
    this.id = data.id;
    this.organization_id = data.organization_id;
    this.workspace_id = data.workspace_id;
    this.action = data.action;
    this.action_category = data.action_category;
    this.actor_id = data.actor_id;
    this.actor_role = data.actor_role;
    this.resource_id = data.resource_id;
    this.resource_type = data.resource_type;
    this.metadata = data.metadata;
    this.audit_trail_hash = data.audit_trail_hash;
    this.previous_hash = data.previous_hash;
    this.timestamp = data.timestamp;
    this.created_at = data.created_at || new Date();

    // Immutability: prevent accidental modification
    Object.freeze(this);
  }

  /**
   * Events are immutable - prevent updates
   */
  static throwIfUpdateAttempt(): never {
    throw new Error('Immutable events cannot be updated');
  }

  /**
   * Events are immutable - prevent deletion
   */
  static throwIfDeleteAttempt(): never {
    throw new Error('Immutable events cannot be deleted');
  }
}
