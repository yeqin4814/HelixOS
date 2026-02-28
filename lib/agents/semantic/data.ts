import { db } from "../../db";
import {
    ContextNode,
    WorkspaceGuide,
    SemanticModel,
    MemoryFragment,
    OperationalAuditLog,
    EntityDefinition,
    FieldDefinition
} from "../../../lib/domain/semantic-types";

/**
 * EASL Data Access Layer
 * 
 * Provides methods for persistence and retrieval across context nodes, 
 * agentic memory, and audit logs.
 */

// --- 1. Context Engineering Tier ---

export const saveContextNode = async (node: ContextNode) => {
    return db.execute(`
        INSERT INTO context_nodes (id, type, name, description, status, metadata)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            type = excluded.type,
            name = excluded.name,
            description = excluded.description,
            status = excluded.status,
            metadata = excluded.metadata,
            updated_at = CURRENT_TIMESTAMP
    `, [node.id, node.type, node.name, node.description, node.status, JSON.stringify(node.metadata || {})]);
};

export const fetchContextNodes = async (type?: ContextNode['type']) => {
    const sql = type ? `SELECT * FROM context_nodes WHERE type = ?` : `SELECT * FROM context_nodes`;
    const rows = await db.query(sql, type ? [type] : []);
    return rows.map(r => ({
        ...r,
        metadata: JSON.parse(r.metadata || '{}')
    }) as ContextNode);
};

export const saveWorkspaceGuide = async (guide: WorkspaceGuide) => {
    return db.execute(`
        INSERT INTO workspace_guides (id, topic, content, author)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            topic = excluded.topic,
            content = excluded.content,
            author = excluded.author,
            last_updated = CURRENT_TIMESTAMP
    `, [guide.id, guide.topic, guide.content, guide.author]);
};

export const fetchWorkspaceGuides = async (topic?: string) => {
    const sql = topic ? `SELECT * FROM workspace_guides WHERE topic = ?` : `SELECT * FROM workspace_guides`;
    return db.query(sql, topic ? [topic] : []) as Promise<WorkspaceGuide[]>;
};

export const saveSemanticModel = async (model: SemanticModel) => {
    return db.execute(`
        INSERT INTO semantic_models (id, name, definition, ontology_standard, ontology_path, hdo_curie, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            definition = excluded.definition,
            ontology_standard = excluded.ontology_standard,
            ontology_path = excluded.ontology_path,
            hdo_curie = excluded.hdo_curie,
            status = excluded.status
    `, [
        model.id,
        model.name,
        model.definition,
        model.ontologyStandard,
        JSON.stringify(model.ontologyPath || []),
        model.HDO_CURIE || null,
        model.status || 'Draft'
    ]);
};

export const fetchSemanticModels = async (ontologyStandard?: string) => {
    const sql = ontologyStandard ? `SELECT * FROM semantic_models WHERE ontology_standard = ?` : `SELECT * FROM semantic_models`;
    const rows = await db.query(sql, ontologyStandard ? [ontologyStandard] : []);
    return rows.map(r => ({
        ...r,
        ontologyStandard: r.ontology_standard,
        ontologyPath: JSON.parse(r.ontology_path || '[]'),
        HDO_CURIE: r.hdo_curie
    }) as SemanticModel);
};

// --- 2. Agentic Memory Infrastructure ---

export const commitMemoryFragment = async (fragment: MemoryFragment) => {
    return db.execute(`
        INSERT INTO memory_fragments (id, tier, session_id, agent_id, content, score, fact_check_status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
        fragment.id || crypto.randomUUID(),
        fragment.tier,
        fragment.sessionId || null,
        fragment.agentId,
        fragment.content,
        fragment.score || 1.0,
        fragment.factCheckStatus || 'Unverified'
    ]);
};

export const getMemories = async (tier: MemoryFragment['tier'], agentId?: string) => {
    let sql = `SELECT * FROM memory_fragments WHERE tier = ?`;
    const args: any[] = [tier];
    if (agentId) {
        sql += ` AND agent_id = ?`;
        args.push(agentId);
    }
    sql += ` ORDER BY timestamp DESC`;
    const rows = await db.query(sql, args);
    return rows.map(r => ({
        ...r,
        sessionId: r.session_id,
        agentId: r.agent_id,
        factCheckStatus: r.fact_check_status
    }) as MemoryFragment);
};

// --- 3. Operational Guardrails & Audit ---

export const logEASLAction = async (log: OperationalAuditLog) => {
    return db.execute(`
        INSERT INTO easl_audit_logs (id, requestor_id, action, decisions, timing, audit_trail_hash)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [
        log.id || crypto.randomUUID(),
        log.requestorId,
        log.action,
        JSON.stringify(log.decisions || []),
        log.timing || 0,
        log.auditTrail || null
    ]);
};

export const fetchAuditLogs = async (requestorId?: string) => {
    const sql = requestorId ? `SELECT * FROM easl_audit_logs WHERE requestor_id = ? ORDER BY timestamp DESC` : `SELECT * FROM easl_audit_logs ORDER BY timestamp DESC`;
    const rows = await db.query(sql, requestorId ? [requestorId] : []);
    return rows.map(r => ({
        ...r,
        requestorId: r.requestor_id,
        decisions: JSON.parse(r.decisions || '[]'),
        auditTrail: r.audit_trail_hash
    }) as OperationalAuditLog);
};

// --- 4. Metadata Blueprint (Agentic Data Objects) ---

export const saveEntityDefinition = async (entity: EntityDefinition) => {
    return db.execute(`
        INSERT INTO entity_definitions (id, name, api_name, description, source_table, primary_key, status, metadata)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(api_name) DO UPDATE SET
            name = excluded.name,
            description = excluded.description,
            source_table = excluded.source_table,
            status = excluded.status,
            metadata = excluded.metadata,
            updated_at = CURRENT_TIMESTAMP
    `, [
        entity.id || crypto.randomUUID(),
        entity.name,
        entity.apiName,
        entity.description,
        entity.sourceTable,
        entity.primaryKey,
        entity.status,
        JSON.stringify(entity.metadata || {})
    ]);
};

export const fetchEntityDefinitions = async (status?: EntityDefinition['status']) => {
    const sql = status ? `SELECT * FROM entity_definitions WHERE status = ?` : `SELECT * FROM entity_definitions`;
    const rows = await db.query(sql, status ? [status] : []);
    return rows.map(r => ({
        ...r,
        apiName: r.api_name,
        sourceTable: r.source_table,
        primaryKey: r.primary_key,
        metadata: JSON.parse(r.metadata || '{}')
    }) as EntityDefinition);
};

export const saveFieldDefinition = async (field: FieldDefinition) => {
    return db.execute(`
        INSERT INTO field_definitions (id, entity_id, name, api_name, data_type, is_pii, semantic_tag, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(entity_id, api_name) DO UPDATE SET
            name = excluded.name,
            data_type = excluded.data_type,
            is_pii = excluded.is_pii,
            semantic_tag = excluded.semantic_tag,
            description = excluded.description
    `, [
        field.id || crypto.randomUUID(),
        field.entityId,
        field.name,
        field.apiName,
        field.dataType,
        field.isPii ? 1 : 0,
        field.semanticTag || null,
        field.description
    ]);
};

export const fetchFieldDefinitions = async (entityId: string) => {
    const rows = await db.query(`SELECT * FROM field_definitions WHERE entity_id = ?`, [entityId]);
    return rows.map(r => ({
        ...r,
        entityId: r.entity_id,
        apiName: r.api_name,
        dataType: r.data_type,
        isPii: Boolean(r.is_pii),
        semanticTag: r.semantic_tag
    }) as FieldDefinition);
};
