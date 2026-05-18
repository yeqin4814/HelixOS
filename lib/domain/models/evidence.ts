/**
 * Evidence Model with Multi-Tenant Support (Plan 06-01)
 * 
 * Represents a piece of evidence (paper, trial, etc.) scoped to an organization.
 * Each evidence record belongs to exactly one organization (organization_id).
 */

export type EvidenceSource = 'pubmed' | 'clinicalTrials' | 'cochrane' | 'semanticScholar' | 'deepScout';

export interface Evidence {
  id: string;
  title: string;
  abstract?: string;
  url?: string;
  doi?: string;
  source: EvidenceSource;
  organization_id: string; // MULTI-TENANT: Required FK to organization
  sources?: string[]; // Multi-source attribution
  created_at: Date;
  updated_at: Date;
  metadata?: Record<string, any>;
}

/**
 * EvidenceModel: Enforces business rules and validation
 */
export class EvidenceModel implements Evidence {
  id: string;
  title: string;
  abstract?: string;
  url?: string;
  doi?: string;
  source: EvidenceSource;
  organization_id: string;
  sources?: string[];
  created_at: Date;
  updated_at: Date;
  metadata?: Record<string, any>;

  constructor(data: Partial<Evidence>) {
    // Validate required fields
    if (!data.id) throw new Error('id is required');
    if (!data.title) throw new Error('title is required');
    if (!data.organization_id) throw new Error('organization_id is required');
    if (!data.source) throw new Error('source is required');

    // Assign properties
    this.id = data.id;
    this.title = data.title;
    this.abstract = data.abstract;
    this.url = data.url;
    this.doi = data.doi;
    this.source = data.source;
    this.organization_id = data.organization_id;
    this.sources = data.sources;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
    this.metadata = data.metadata;
  }
}
