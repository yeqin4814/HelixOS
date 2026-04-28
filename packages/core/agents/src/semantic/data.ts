import { db } from "@/lib/db";
import { heartbeatAggregator } from "./heartbeat-aggregator";
import {
    ContextNode,
    WorkspaceGuide,
    SemanticModel,
    MemoryFragment,
    OperationalAuditLog,
    EntityDefinition,
    FieldDefinition,
    EntityRelationship,
    MetadataVersion,
    BusinessGlossaryTerm,
    DataQualityRule,
    ClassificationTag
} from "@/lib/domain/semantic-types";

/**
 * EASL Data Access Layer
 * 
 * Provides methods for persistence and retrieval across context nodes, 
 * agentic memory, audit logs, and the metadata store.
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
        metadata: JSON.parse((r.metadata as string) || '{}')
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
    const rows = await db.query(sql, topic ? [topic] : []);
    return rows as unknown as WorkspaceGuide[];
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
        ontologyStandard: r.ontology_standard as string,
        ontologyPath: JSON.parse((r.ontology_path as string) || '[]'),
        HDO_CURIE: r.hdo_curie as string
    }) as SemanticModel);
};

// --- 2. Agentic Memory Infrastructure ---

export const commitMemoryFragment = async (fragment: MemoryFragment) => {
    return heartbeatAggregator.addMemory(fragment);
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
    return heartbeatAggregator.addAuditLog(log);
};

export const fetchAuditLogs = async (requestorId?: string) => {
    const sql = requestorId ? `SELECT * FROM easl_audit_logs WHERE requestor_id = ? ORDER BY timestamp DESC` : `SELECT * FROM easl_audit_logs ORDER BY timestamp DESC`;
    const rows = await db.query(sql, requestorId ? [requestorId] : []);
    return rows.map(r => ({
        ...r,
        requestorId: r.requestor_id as string,
        decisions: JSON.parse((r.decisions as string) || '[]'),
        auditTrail: r.audit_trail_hash as string
    }) as OperationalAuditLog);
};

// --- 4. Metadata Blueprint (Agentic Data Objects) ---

export const saveEntityDefinition = async (entity: EntityDefinition) => {
    return db.execute(`
        INSERT INTO entity_definitions (id, name, api_name, description, source_table, primary_key, status, owner, domain, quality_score, tags, metadata)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(api_name) DO UPDATE SET
            name = excluded.name,
            description = excluded.description,
            source_table = excluded.source_table,
            status = excluded.status,
            owner = excluded.owner,
            domain = excluded.domain,
            quality_score = excluded.quality_score,
            tags = excluded.tags,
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
        entity.owner || null,
        entity.domain || null,
        entity.qualityScore || null,
        JSON.stringify(entity.tags || []),
        JSON.stringify(entity.metadata || {})
    ]);
};

export const fetchEntityDefinitions = async (status?: EntityDefinition['status']) => {
    const sql = status ? `SELECT * FROM entity_definitions WHERE status = ?` : `SELECT * FROM entity_definitions`;
    const rows = await db.query(sql, status ? [status] : []);
    return rows.map(r => ({
        ...r,
        apiName: r.api_name as string,
        sourceTable: r.source_table as string,
        primaryKey: r.primary_key as string,
        qualityScore: r.quality_score as number,
        tags: JSON.parse((r.tags as string) || '[]'),
        metadata: JSON.parse((r.metadata as string) || '{}')
    }) as EntityDefinition);
};

export const saveFieldDefinition = async (field: FieldDefinition) => {
    return db.execute(`
        INSERT INTO field_definitions (id, entity_id, name, api_name, data_type, is_pii, nullable, default_value, validation_rule, glossary_term_id, semantic_tag, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(entity_id, api_name) DO UPDATE SET
            name = excluded.name,
            data_type = excluded.data_type,
            is_pii = excluded.is_pii,
            nullable = excluded.nullable,
            default_value = excluded.default_value,
            validation_rule = excluded.validation_rule,
            glossary_term_id = excluded.glossary_term_id,
            semantic_tag = excluded.semantic_tag,
            description = excluded.description
    `, [
        field.id || crypto.randomUUID(),
        field.entityId,
        field.name,
        field.apiName,
        field.dataType,
        field.isPii ? 1 : 0,
        field.nullable !== false ? 1 : 0,
        field.defaultValue || null,
        field.validationRule || null,
        field.glossaryTermId || null,
        field.semanticTag || null,
        field.description
    ]);
};

export const fetchFieldDefinitions = async (entityId: string) => {
    const rows = await db.query(`SELECT * FROM field_definitions WHERE entity_id = ?`, [entityId]);
    return rows.map(r => ({
        ...r,
        entityId: r.entity_id as string,
        apiName: r.api_name as string,
        dataType: r.data_type as string,
        isPii: Boolean(r.is_pii),
        nullable: Boolean(r.nullable),
        defaultValue: r.default_value as string,
        validationRule: r.validation_rule as string,
        glossaryTermId: r.glossary_term_id as string,
        semanticTag: r.semantic_tag as string
    }) as FieldDefinition);
};

// --- 5. Entity Relationships ---

export const saveEntityRelationship = async (rel: EntityRelationship) => {
    return db.execute(`
        INSERT INTO entity_relationships (id, source_entity_id, target_entity_id, type, join_key, description)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            type = excluded.type,
            join_key = excluded.join_key,
            description = excluded.description
    `, [
        rel.id || crypto.randomUUID(),
        rel.sourceEntityId,
        rel.targetEntityId,
        rel.type,
        rel.joinKey,
        rel.description
    ]);
};

export const fetchEntityRelationships = async (entityId?: string) => {
    const sql = entityId
        ? `SELECT * FROM entity_relationships WHERE source_entity_id = ? OR target_entity_id = ?`
        : `SELECT * FROM entity_relationships`;
    const rows = await db.query(sql, entityId ? [entityId, entityId] : []);
    return rows.map(r => ({
        ...r,
        sourceEntityId: r.source_entity_id,
        targetEntityId: r.target_entity_id,
        joinKey: r.join_key
    }) as EntityRelationship);
};

// --- 6. Metadata Store ---

// -- Versioning --

export const saveMetadataVersion = async (version: MetadataVersion) => {
    return db.execute(`
        INSERT OR REPLACE INTO metadata_versions (id, target_id, target_type, change_type, changed_by, change_summary, previous_value, new_value)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
        version.id || crypto.randomUUID(),
        version.targetId,
        version.targetType,
        version.changeType,
        version.changedBy,
        version.changeSummary,
        version.previousValue || null,
        version.newValue || null
    ]);
};

export const fetchMetadataVersions = async (targetId: string) => {
    const rows = await db.query(
        `SELECT * FROM metadata_versions WHERE target_id = ? ORDER BY timestamp DESC`,
        [targetId]
    );
    return rows.map(r => ({
        ...r,
        targetId: r.target_id,
        targetType: r.target_type,
        changeType: r.change_type,
        changedBy: r.changed_by,
        changeSummary: r.change_summary,
        previousValue: r.previous_value,
        newValue: r.new_value
    }) as MetadataVersion);
};

export const fetchLatestMetadataVersion = async () => {
    const rows = await db.query(
        `SELECT * FROM metadata_versions ORDER BY timestamp DESC LIMIT 1`
    );
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
        ...r,
        targetId: r.target_id,
        targetType: r.target_type,
        changeType: r.change_type,
        changedBy: r.changed_by,
        changeSummary: r.change_summary,
        previousValue: r.previous_value,
        newValue: r.new_value
    } as MetadataVersion;
};

// -- Business Glossary --

export const saveGlossaryTerm = async (term: BusinessGlossaryTerm) => {
    return db.execute(`
        INSERT INTO business_glossary (id, term, abbreviation, definition, domain, steward, synonyms, related_terms, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            term = excluded.term,
            abbreviation = excluded.abbreviation,
            definition = excluded.definition,
            domain = excluded.domain,
            steward = excluded.steward,
            synonyms = excluded.synonyms,
            related_terms = excluded.related_terms,
            status = excluded.status,
            updated_at = CURRENT_TIMESTAMP
    `, [
        term.id || crypto.randomUUID(),
        term.term,
        term.abbreviation || null,
        term.definition,
        term.domain,
        term.steward,
        JSON.stringify(term.synonyms || []),
        JSON.stringify(term.relatedTerms || []),
        term.status
    ]);
};

export const fetchGlossaryTerms = async (domain?: string) => {
    const sql = domain
        ? `SELECT * FROM business_glossary WHERE domain = ? ORDER BY term`
        : `SELECT * FROM business_glossary ORDER BY term`;
    const rows = await db.query(sql, domain ? [domain] : []);
    return rows.map(r => ({
        ...r,
        synonyms: JSON.parse((r.synonyms as string) || '[]'),
        relatedTerms: JSON.parse((r.related_terms as string) || '[]')
    }) as BusinessGlossaryTerm);
};

// -- Data Quality Rules --

export const saveDataQualityRule = async (rule: DataQualityRule) => {
    return db.execute(`
        INSERT INTO data_quality_rules (id, entity_id, field_id, dimension, rule_name, rule_expression, threshold, current_score, last_evaluated, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            dimension = excluded.dimension,
            rule_name = excluded.rule_name,
            rule_expression = excluded.rule_expression,
            threshold = excluded.threshold,
            current_score = excluded.current_score,
            last_evaluated = excluded.last_evaluated,
            status = excluded.status
    `, [
        rule.id || crypto.randomUUID(),
        rule.entityId,
        rule.fieldId || null,
        rule.dimension,
        rule.ruleName,
        rule.ruleExpression,
        rule.threshold,
        rule.currentScore || null,
        rule.lastEvaluated ? rule.lastEvaluated.toISOString() : null,
        rule.status || 'ACTIVE'
    ]);
};

export const fetchDataQualityRules = async (entityId?: string) => {
    const sql = entityId
        ? `SELECT * FROM data_quality_rules WHERE entity_id = ? ORDER BY dimension`
        : `SELECT * FROM data_quality_rules ORDER BY entity_id, dimension`;
    const rows = await db.query(sql, entityId ? [entityId] : []);
    return rows.map(r => ({
        ...r,
        entityId: r.entity_id as string,
        fieldId: r.field_id as string,
        ruleName: r.rule_name as string,
        ruleExpression: r.rule_expression as string,
        currentScore: r.current_score as number,
        lastEvaluated: r.last_evaluated ? new Date(r.last_evaluated as string) : undefined
    }) as DataQualityRule);
};

// -- Classification Tags --

export const saveClassificationTag = async (tag: ClassificationTag) => {
    return db.execute(`
        INSERT INTO classification_tags (id, category, label, color, description, parent_id)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            category = excluded.category,
            label = excluded.label,
            color = excluded.color,
            description = excluded.description,
            parent_id = excluded.parent_id
    `, [
        tag.id || crypto.randomUUID(),
        tag.category,
        tag.label,
        tag.color || null,
        tag.description || null,
        tag.parentId || null
    ]);
};

export const fetchClassificationTags = async (category?: string) => {
    const sql = category
        ? `SELECT * FROM classification_tags WHERE category = ? ORDER BY label`
        : `SELECT * FROM classification_tags ORDER BY category, label`;
    const rows = await db.query(sql, category ? [category] : []);
    return rows.map(r => ({
        ...r,
        parentId: r.parent_id as string
    }) as ClassificationTag);
};
