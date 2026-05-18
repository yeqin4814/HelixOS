/**
 * Safety Bounded Context: Entities and Value Objects
 * 
 * This module defines the core data model for Pharmacovigilance signal detection,
 * including imports, source versions, candidate signals, transitions, literature links,
 * and audit events. All entities follow provenance-first design:
 * - Signals reference source versions (immutable import snapshots)
 * - Transitions are append-only with actor + rationale
 * - Audit events capture all state changes for compliance
 */

/**
 * Workflow state machine for Safety signals
 */
export type SafetySignalState = 'candidate' | 'in_review' | 'monitor' | 'confirmed' | 'closed';

/**
 * Source type for Safety imports
 */
export type SafetySourceType = 'FAERS' | 'LITERATURE' | 'CLINICAL_TRIAL' | 'POST_MARKET';

/**
 * PV role types for auth enforcement
 */
export type PVRole = 'pv_admin' | 'pv_reviewer' | 'pv_read_only';

/**
 * SafetyImport: represents a bulk import operation (e.g., FAERS batch)
 */
export interface SafetyImport {
  id: string;
  sourceType: SafetySourceType;
  importedByUser: string;
  importedAt: Date;
  completedAt?: Date;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  errorSummary?: string;
}

/**
 * SafetySourceVersion: immutable snapshot of a completed import
 * Used as reference point for all signals created from this import
 */
export interface SafetySourceVersion {
  id: string;
  importId: string;
  sourceType: SafetySourceType;
  sourceVersion: string; // e.g., "FAERS-2026-05" or "PMC-2026-Q2"
  recordCount: number;
  importedAt: Date;
  completedAt: Date;
  importWindowStart?: Date;
  importWindowEnd?: Date;
}

/**
 * SafetyMonitoredProduct: configuration for products under surveillance
 */
export interface SafetyMonitoredProduct {
  id: string;
  name: string;
  activeIngredient: string;
  indication?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * SafetyMonitoredEvent: adverse event type under surveillance
 */
export interface SafetyMonitoredEvent {
  id: string;
  meddraCode?: string;
  meddraPreferredTerm: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * SafetyDetectionRule: rule for identifying candidate signals
 */
export interface SafetyDetectionRule {
  id: string;
  productId: string;
  eventId: string;
  minimumFaeersCount: number;
  minimumLiteratureCount: number;
  confidenceThreshold: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * SafetyCandidateSignal: a potential adverse event signal
 * Must reference a source version (immutable import snapshot)
 */
export interface SafetyCandidateSignal {
  id: string;
  sourceVersionId: string; // references SafetySourceVersion
  productId: string;
  eventId: string;
  state: SafetySignalState;
  confidence: number; // 0.0 - 1.0
  faeers_count: number;
  literature_count: number;
  notes?: string;
  assignedToUser?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * SafetySignalTransition: append-only record of state changes
 * Preserves actor, role, and rationale for audit purposes
 */
export interface SafetySignalTransition {
  id: string;
  signalId: string;
  fromState: SafetySignalState;
  toState: SafetySignalState;
  actor: string;
  actorRole: PVRole;
  rationale: string;
  createdAt: Date;
  // Note: no updatedAt — transitions are immutable
}

/**
 * SafetyLiteratureLink: reference to external literature evidence
 */
export interface SafetyLiteratureLink {
  id: string;
  signalId: string;
  pmcId?: string;
  pubmedId?: string;
  title: string;
  authors?: string;
  publicationDate?: Date;
  relevanceScore?: number;
  status: 'pending' | 'accepted' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: Date;
  createdAt: Date;
}

/**
 * SafetyAuditEvent: compliance audit record for all state changes
 */
export interface SafetyAuditEvent {
  id: string;
  eventType: 'signal_transition' | 'signal_assignment' | 'literature_review' | 'export_generated' | 'config_change';
  signalId?: string;
  actor: string;
  actorRole: PVRole;
  change: Record<string, any>;
  timestamp: Date;
}

/**
 * SafetyExportArtifact: generated export package (PDF, DOCX, etc.)
 */
export interface SafetyExportArtifact {
  id: string;
  signalIds: string[];
  exportFormat: 'PDF' | 'DOCX' | 'CSV';
  exportedBy: string;
  exportedAt: Date;
  fileName: string;
  storagePath: string;
}

/**
 * Repository Contract: defines all persistence operations
 * Implemented by SQL repository in packages/core/db
 */
export interface SafetyRepository {
  // Import operations
  createImport(importData: Omit<SafetyImport, 'id' | 'importedAt'>): Promise<SafetyImport>;
  getImport(importId: string): Promise<SafetyImport | null>;
  listImports(): Promise<SafetyImport[]>;

  // Source version operations
  createSourceVersion(data: Omit<SafetySourceVersion, 'id'>): Promise<SafetySourceVersion>;
  getSourceVersion(versionId: string): Promise<SafetySourceVersion | null>;
  getSourceVersionsByImport(importId: string): Promise<SafetySourceVersion[]>;

  // Product/Event operations
  createMonitoredProduct(data: Omit<SafetyMonitoredProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<SafetyMonitoredProduct>;
  listMonitoredProducts(): Promise<SafetyMonitoredProduct[]>;
  createMonitoredEvent(data: Omit<SafetyMonitoredEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<SafetyMonitoredEvent>;
  listMonitoredEvents(): Promise<SafetyMonitoredEvent[]>;

  // Rule operations
  createDetectionRule(data: Omit<SafetyDetectionRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<SafetyDetectionRule>;
  listDetectionRules(productId?: string): Promise<SafetyDetectionRule[]>;

  // Signal operations
  createCandidateSignal(data: Omit<SafetyCandidateSignal, 'id' | 'createdAt' | 'updatedAt'>): Promise<SafetyCandidateSignal>;
  getCandidateSignal(signalId: string): Promise<SafetyCandidateSignal | null>;
  listCandidateSignals(filters?: { state?: SafetySignalState; productId?: string; sourceVersionId?: string }): Promise<SafetyCandidateSignal[]>;
  updateCandidateSignal(signalId: string, updates: Partial<SafetyCandidateSignal>): Promise<SafetyCandidateSignal>;

  // Transition operations (append-only)
  recordTransition(data: Omit<SafetySignalTransition, 'id' | 'createdAt'>): Promise<SafetySignalTransition>;
  getTransitionsForSignal(signalId: string): Promise<SafetySignalTransition[]>;

  // Literature link operations
  createLiteratureLink(data: Omit<SafetyLiteratureLink, 'id' | 'createdAt'>): Promise<SafetyLiteratureLink>;
  listLinksForSignal(signalId: string): Promise<SafetyLiteratureLink[]>;
  updateLiteratureLink(linkId: string, updates: Partial<SafetyLiteratureLink>): Promise<SafetyLiteratureLink>;

  // Audit event operations (append-only)
  recordAuditEvent(data: Omit<SafetyAuditEvent, 'id'>): Promise<SafetyAuditEvent>;
  getAuditEventsForSignal(signalId: string): Promise<SafetyAuditEvent[]>;

  // Export artifact operations
  createExportArtifact(data: Omit<SafetyExportArtifact, 'id'>): Promise<SafetyExportArtifact>;
  getExportArtifact(artifactId: string): Promise<SafetyExportArtifact | null>;
  listExportArtifacts(signalId?: string): Promise<SafetyExportArtifact[]>;
}
