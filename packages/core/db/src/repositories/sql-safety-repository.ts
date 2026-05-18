/**
 * SQL Safety Repository Implementation
 * 
 * Persists Safety domain entities using the IDatabase abstraction.
 * All entities follow append-only/immutable patterns for audit compliance.
 */

import { v4 as uuidv4 } from 'uuid';
import type { IDatabase } from '../types';
import type {
  SafetyRepository,
  SafetyImport,
  SafetySourceVersion,
  SafetyMonitoredProduct,
  SafetyMonitoredEvent,
  SafetyDetectionRule,
  SafetyCandidateSignal,
  SafetySignalTransition,
  SafetyLiteratureLink,
  SafetyAuditEvent,
  SafetyExportArtifact,
  SafetySignalState,
  
  PVRole,
} from '@helix/core-domain';

/**
 * Factory function to create a SQL-backed Safety repository
 */
export function createSafetyRepository(db: IDatabase): SafetyRepository {
  const rowToLink = (row: any): SafetyLiteratureLink => ({
    id: row.id,
    signalId: row.signal_id,
    pmcId: row.pmc_id,
    pubmedId: row.pubmed_id,
    title: row.title,
    authors: row.authors,
    publicationDate: row.publication_date ? new Date(row.publication_date) : undefined,
    relevanceScore: row.relevance_score,
    status: row.status,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : undefined,
    createdAt: new Date(row.created_at),
  });

  return {
    // ========== Import Operations ==========
    async createImport(importData): Promise<SafetyImport> {
      const id = uuidv4();
      const now = new Date().toISOString();
      const importRecord: SafetyImport = {
        id,
        ...importData,
        importedAt: now as unknown as Date,
      };
      
      await db.execute(
        `INSERT INTO safety_imports (id, source_type, imported_by_user, imported_at, total_records, successful_records, failed_records, error_summary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, importData.sourceType, importData.importedByUser, now, importData.totalRecords, importData.successfulRecords, importData.failedRecords, importData.errorSummary || null]
      );
      
      return importRecord;
    },

    async getImport(importId: string): Promise<SafetyImport | null> {
      const results = await db.query(
        'SELECT * FROM safety_imports WHERE id = ?',
        [importId]
      );
      
      if (results.length === 0) return null;
      
      const row = results[0] as any;
      return {
        id: row.id,
        sourceType: row.source_type,
        importedByUser: row.imported_by_user,
        importedAt: new Date(row.imported_at),
        completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
        totalRecords: row.total_records,
        successfulRecords: row.successful_records,
        failedRecords: row.failed_records,
        errorSummary: row.error_summary,
      };
    },

    async listImports(): Promise<SafetyImport[]> {
      const results = await db.query('SELECT * FROM safety_imports ORDER BY imported_at DESC');
      
      return (results as any[]).map(row => ({
        id: row.id,
        sourceType: row.source_type,
        importedByUser: row.imported_by_user,
        importedAt: new Date(row.imported_at),
        completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
        totalRecords: row.total_records,
        successfulRecords: row.successful_records,
        failedRecords: row.failed_records,
        errorSummary: row.error_summary,
      }));
    },

    // ========== Source Version Operations ==========
    async createSourceVersion(data): Promise<SafetySourceVersion> {
      const id = uuidv4();
      
      await db.execute(
        `INSERT INTO safety_source_versions (
          id,
          import_id,
          source_type,
          source_version,
          record_count,
          imported_at,
          completed_at,
          import_window_start,
          import_window_end
        )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.importId,
          data.sourceType,
          data.sourceVersion,
          data.recordCount,
          data.importedAt,
          data.completedAt,
          data.importWindowStart ?? null,
          data.importWindowEnd ?? null,
        ]
      );
      
      return {
        id,
        ...data,
      };
    },

    async getSourceVersion(versionId: string): Promise<SafetySourceVersion | null> {
      const results = await db.query(
        'SELECT * FROM safety_source_versions WHERE id = ?',
        [versionId]
      );
      
      if (results.length === 0) return null;
      
      const row = results[0] as any;
      return {
        id: row.id,
        importId: row.import_id,
        sourceType: row.source_type,
        sourceVersion: row.source_version,
        recordCount: row.record_count,
        importedAt: new Date(row.imported_at),
        completedAt: new Date(row.completed_at),
        importWindowStart: row.import_window_start ? new Date(row.import_window_start) : undefined,
        importWindowEnd: row.import_window_end ? new Date(row.import_window_end) : undefined,
      };
    },

    async getSourceVersionsByImport(importId: string): Promise<SafetySourceVersion[]> {
      const results = await db.query(
        'SELECT * FROM safety_source_versions WHERE import_id = ? ORDER BY completed_at DESC',
        [importId]
      );
      
      return (results as any[]).map(row => ({
        id: row.id,
        importId: row.import_id,
        sourceType: row.source_type,
        sourceVersion: row.source_version,
        recordCount: row.record_count,
        importedAt: new Date(row.imported_at),
        completedAt: new Date(row.completed_at),
        importWindowStart: row.import_window_start ? new Date(row.import_window_start) : undefined,
        importWindowEnd: row.import_window_end ? new Date(row.import_window_end) : undefined,
      }));
    },

    // ========== Product Operations ==========
    async createMonitoredProduct(data): Promise<SafetyMonitoredProduct> {
      const id = uuidv4();
      const now = new Date().toISOString();
      
      await db.execute(
        `INSERT INTO safety_monitored_products (id, name, active_ingredient, indication, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, data.name, data.activeIngredient, data.indication, data.status, now, now]
      );
      
      return {
        id,
        ...data,
        createdAt: new Date(now),
        updatedAt: new Date(now),
      };
    },

    async listMonitoredProducts(): Promise<SafetyMonitoredProduct[]> {
      const results = await db.query(
        'SELECT * FROM safety_monitored_products WHERE status = \'active\' ORDER BY name'
      );
      
      return (results as any[]).map(row => ({
        id: row.id,
        name: row.name,
        activeIngredient: row.active_ingredient,
        indication: row.indication,
        status: row.status,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    },

    // ========== Event Operations ==========
    async createMonitoredEvent(data): Promise<SafetyMonitoredEvent> {
      const id = uuidv4();
      const now = new Date().toISOString();
      const meddraCode = data.meddraCode ?? null;
      
      await db.execute(
        `INSERT INTO safety_monitored_events (id, meddra_code, meddra_preferred_term, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, meddraCode, data.meddraPreferredTerm, data.status, now, now]
      );
      
      return {
        id,
        ...data,
        meddraCode: data.meddraCode,
        createdAt: new Date(now),
        updatedAt: new Date(now),
      };
    },

    async listMonitoredEvents(): Promise<SafetyMonitoredEvent[]> {
      const results = await db.query(
        'SELECT * FROM safety_monitored_events WHERE status = \'active\' ORDER BY meddra_preferred_term'
      );
      
      return (results as any[]).map(row => ({
        id: row.id,
        meddraCode: row.meddra_code,
        meddraPreferredTerm: row.meddra_preferred_term,
        status: row.status,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    },

    // ========== Detection Rule Operations ==========
    async createDetectionRule(data): Promise<SafetyDetectionRule> {
      const id = uuidv4();
      const now = new Date().toISOString();
      
      await db.execute(
        `INSERT INTO safety_detection_rules (id, product_id, event_id, minimum_faers_count, minimum_literature_count, confidence_threshold, active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, data.productId, data.eventId, data.minimumFaeersCount, data.minimumLiteratureCount, data.confidenceThreshold, data.active ? 1 : 0, now, now]
      );
      
      return {
        id,
        ...data,
        createdAt: new Date(now),
        updatedAt: new Date(now),
      };
    },

    async listDetectionRules(productId?: string): Promise<SafetyDetectionRule[]> {
      const query = productId
        ? 'SELECT * FROM safety_detection_rules WHERE product_id = ? AND active = 1 ORDER BY created_at DESC'
        : 'SELECT * FROM safety_detection_rules WHERE active = 1 ORDER BY created_at DESC';
      
      const results = await db.query(query, productId ? [productId] : []);
      
      return (results as any[]).map(row => ({
        id: row.id,
        productId: row.product_id,
        eventId: row.event_id,
        minimumFaeersCount: row.minimum_faers_count,
        minimumLiteratureCount: row.minimum_literature_count,
        confidenceThreshold: row.confidence_threshold,
        active: Boolean(row.active),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    },

    // ========== Signal Operations ==========
    async createCandidateSignal(data): Promise<SafetyCandidateSignal> {
      const id = uuidv4();
      const now = new Date().toISOString();
      
      await db.execute(
        `INSERT INTO safety_candidate_signals (id, source_version_id, product_id, event_id, state, confidence, faers_count, literature_count, notes, assigned_to_user, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, data.sourceVersionId, data.productId, data.eventId, data.state, data.confidence, data.faeers_count, data.literature_count, data.notes, data.assignedToUser, now, now]
      );
      
      return {
        id,
        ...data,
        createdAt: new Date(now),
        updatedAt: new Date(now),
      };
    },

    async getCandidateSignal(signalId: string): Promise<SafetyCandidateSignal | null> {
      const results = await db.query(
        'SELECT * FROM safety_candidate_signals WHERE id = ?',
        [signalId]
      );
      
      if (results.length === 0) return null;
      
      const row = results[0] as any;
      return {
        id: row.id,
        sourceVersionId: row.source_version_id,
        productId: row.product_id,
        eventId: row.event_id,
        state: row.state as SafetySignalState,
        confidence: row.confidence,
        faeers_count: row.faers_count,
        literature_count: row.literature_count,
        notes: row.notes,
        assignedToUser: row.assigned_to_user,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    },

    async listCandidateSignals(filters?): Promise<SafetyCandidateSignal[]> {
      let query = 'SELECT * FROM safety_candidate_signals WHERE 1=1';
      const params: any[] = [];
      
      if (filters?.state) {
        query += ' AND state = ?';
        params.push(filters.state);
      }
      if (filters?.productId) {
        query += ' AND product_id = ?';
        params.push(filters.productId);
      }
      if (filters?.sourceVersionId) {
        query += ' AND source_version_id = ?';
        params.push(filters.sourceVersionId);
      }
      
      query += ' ORDER BY created_at DESC';
      
      const results = await db.query(query, params);
      
      return (results as any[]).map(row => ({
        id: row.id,
        sourceVersionId: row.source_version_id,
        productId: row.product_id,
        eventId: row.event_id,
        state: row.state as SafetySignalState,
        confidence: row.confidence,
        faeers_count: row.faers_count,
        literature_count: row.literature_count,
        notes: row.notes,
        assignedToUser: row.assigned_to_user,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    },

    async updateCandidateSignal(signalId: string, updates: Partial<SafetyCandidateSignal>): Promise<SafetyCandidateSignal> {
      const now = new Date().toISOString();
      const setClause: string[] = [];
      const params: any[] = [];
      
      if (updates.sourceVersionId !== undefined) {
        setClause.push('source_version_id = ?');
        params.push(updates.sourceVersionId);
      }
      if (updates.state !== undefined) {
        setClause.push('state = ?');
        params.push(updates.state);
      }
      if (updates.confidence !== undefined) {
        setClause.push('confidence = ?');
        params.push(updates.confidence);
      }
      if (updates.faeers_count !== undefined) {
        setClause.push('faers_count = ?');
        params.push(updates.faeers_count);
      }
      if (updates.literature_count !== undefined) {
        setClause.push('literature_count = ?');
        params.push(updates.literature_count);
      }
      if (updates.notes !== undefined) {
        setClause.push('notes = ?');
        params.push(updates.notes);
      }
      if (Object.prototype.hasOwnProperty.call(updates, 'assignedToUser')) {
        setClause.push('assigned_to_user = ?');
        params.push(updates.assignedToUser ?? null);
      }
      
      setClause.push('updated_at = ?');
      params.push(now);
      params.push(signalId);
      
      await db.execute(
        `UPDATE safety_candidate_signals SET ${setClause.join(', ')} WHERE id = ?`,
        params
      );
      
      const updated = await this.getCandidateSignal(signalId);
      if (!updated) throw new Error(`Signal ${signalId} not found after update`);
      return updated;
    },

    // ========== Transition Operations (Append-Only) ==========
    async recordTransition(data): Promise<SafetySignalTransition> {
      const id = uuidv4();
      const createdAt = new Date();
      
      await db.execute(
        `INSERT INTO safety_signal_transitions (id, signal_id, from_state, to_state, actor, actor_role, rationale, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, data.signalId, data.fromState, data.toState, data.actor, data.actorRole, data.rationale, createdAt.toISOString()]
      );
      
      return {
        id,
        ...data,
        createdAt,
      };
    },

    async getTransitionsForSignal(signalId: string): Promise<SafetySignalTransition[]> {
      const results = await db.query(
        'SELECT * FROM safety_signal_transitions WHERE signal_id = ? ORDER BY created_at ASC',
        [signalId]
      );
      
      return (results as any[]).map(row => ({
        id: row.id,
        signalId: row.signal_id,
        fromState: row.from_state as SafetySignalState,
        toState: row.to_state as SafetySignalState,
        actor: row.actor,
        actorRole: row.actor_role as PVRole,
        rationale: row.rationale,
        createdAt: new Date(row.created_at),
      }));
    },

    // ========== Literature Link Operations ==========
    async createLiteratureLink(data): Promise<SafetyLiteratureLink> {
      const id = uuidv4();
      
      await db.execute(
        `INSERT INTO safety_literature_links (id, signal_id, pmc_id, pubmed_id, title, authors, publication_date, relevance_score, status, reviewed_by, reviewed_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, data.signalId, data.pmcId, data.pubmedId, data.title, data.authors, data.publicationDate, data.relevanceScore, data.status, data.reviewedBy, data.reviewedAt, new Date().toISOString()]
      );
      
      return {
        id,
        ...data,
        createdAt: new Date(),
      };
    },

    async listLinksForSignal(signalId: string): Promise<SafetyLiteratureLink[]> {
      const results = await db.query(
        'SELECT * FROM safety_literature_links WHERE signal_id = ? ORDER BY created_at DESC',
        [signalId]
      );
      
      return (results as any[]).map(row => ({
        id: row.id,
        signalId: row.signal_id,
        pmcId: row.pmc_id,
        pubmedId: row.pubmed_id,
        title: row.title,
        authors: row.authors,
        publicationDate: row.publication_date ? new Date(row.publication_date) : undefined,
        relevanceScore: row.relevance_score,
        status: row.status,
        reviewedBy: row.reviewed_by,
        reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : undefined,
        createdAt: new Date(row.created_at),
      }));
    },

    async updateLiteratureLink(linkId: string, updates: Partial<SafetyLiteratureLink>): Promise<SafetyLiteratureLink> {
      const setClause: string[] = [];
      const params: any[] = [];
      
      if (updates.status !== undefined) {
        setClause.push('status = ?');
        params.push(updates.status);
      }
      if (updates.relevanceScore !== undefined) {
        setClause.push('relevance_score = ?');
        params.push(updates.relevanceScore);
      }
      if (updates.reviewedBy !== undefined) {
        setClause.push('reviewed_by = ?');
        params.push(updates.reviewedBy);
      }
      if (updates.reviewedAt !== undefined) {
        setClause.push('reviewed_at = ?');
        params.push(updates.reviewedAt);
      }
      
      if (setClause.length === 0) {
        const link = await db.query('SELECT * FROM safety_literature_links WHERE id = ?', [linkId]);
        if (link.length === 0) throw new Error(`Link ${linkId} not found`);
        return rowToLink(link[0] as any);
      }
      
      params.push(linkId);
      await db.execute(
        `UPDATE safety_literature_links SET ${setClause.join(', ')} WHERE id = ?`,
        params
      );
      
      const updated = await db.query('SELECT * FROM safety_literature_links WHERE id = ?', [linkId]);
      if (updated.length === 0) throw new Error(`Link ${linkId} not found after update`);
      return rowToLink(updated[0] as any);
    },

    // ========== Audit Event Operations (Append-Only) ==========
    async recordAuditEvent(data): Promise<SafetyAuditEvent> {
      const id = uuidv4();
      
      await db.execute(
        `INSERT INTO safety_audit_events (id, event_type, signal_id, actor, actor_role, change_json, timestamp)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, data.eventType, data.signalId, data.actor, data.actorRole, JSON.stringify(data.change), data.timestamp]
      );
      
      return {
        id,
        ...data,
      };
    },

    async getAuditEventsForSignal(signalId: string): Promise<SafetyAuditEvent[]> {
      const results = await db.query(
        'SELECT * FROM safety_audit_events WHERE signal_id = ? ORDER BY timestamp ASC',
        [signalId]
      );
      
      return (results as any[]).map(row => ({
        id: row.id,
        eventType: row.event_type,
        signalId: row.signal_id,
        actor: row.actor,
        actorRole: row.actor_role as PVRole,
        change: JSON.parse(row.change_json),
        timestamp: new Date(row.timestamp),
      }));
    },

    // ========== Export Artifact Operations ==========
    async createExportArtifact(data): Promise<SafetyExportArtifact> {
      const id = uuidv4();
      
      await db.execute(
        `INSERT INTO safety_export_artifacts (id, signal_ids_json, export_format, exported_by, exported_at, file_name, storage_path)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, JSON.stringify(data.signalIds), data.exportFormat, data.exportedBy, data.exportedAt, data.fileName, data.storagePath]
      );
      
      return {
        id,
        ...data,
      };
    },

    async getExportArtifact(artifactId: string): Promise<SafetyExportArtifact | null> {
      const results = await db.query(
        'SELECT * FROM safety_export_artifacts WHERE id = ?',
        [artifactId]
      );
      
      if (results.length === 0) return null;
      
      const row = results[0] as any;
      return {
        id: row.id,
        signalIds: JSON.parse(row.signal_ids_json),
        exportFormat: row.export_format,
        exportedBy: row.exported_by,
        exportedAt: new Date(row.exported_at),
        fileName: row.file_name,
        storagePath: row.storage_path,
      };
    },

    async listExportArtifacts(signalId?: string): Promise<SafetyExportArtifact[]> {
      let query = 'SELECT * FROM safety_export_artifacts WHERE 1=1';
      const params: any[] = [];
      
      if (signalId) {
        query += ' AND signal_ids_json LIKE ?';
        params.push(`%"${signalId}"%`);
      }
      
      query += ' ORDER BY exported_at DESC';
      
      const results = await db.query(query, params);
      
      return (results as any[]).map(row => ({
        id: row.id,
        signalIds: JSON.parse(row.signal_ids_json),
        exportFormat: row.export_format,
        exportedBy: row.exported_by,
        exportedAt: new Date(row.exported_at),
        fileName: row.file_name,
        storagePath: row.storage_path,
      }));
    },

  };
}
