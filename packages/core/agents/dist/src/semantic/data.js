import { db } from "@/lib/db";
import { heartbeatAggregator } from "./heartbeat-aggregator";
/**
 * EASL Data Access Layer
 *
 * Provides methods for persistence and retrieval across context nodes,
 * agentic memory, audit logs, and the metadata store.
 */
// --- 1. Context Engineering Tier ---
export const saveContextNode = async (node) => {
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
export const fetchContextNodes = async (type) => {
    const sql = type ? `SELECT * FROM context_nodes WHERE type = ?` : `SELECT * FROM context_nodes`;
    const rows = await db.query(sql, type ? [type] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { metadata: JSON.parse(r.metadata || '{}') })));
};
export const saveWorkspaceGuide = async (guide) => {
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
export const fetchWorkspaceGuides = async (topic) => {
    const sql = topic ? `SELECT * FROM workspace_guides WHERE topic = ?` : `SELECT * FROM workspace_guides`;
    const rows = await db.query(sql, topic ? [topic] : []);
    return rows;
};
export const saveSemanticModel = async (model) => {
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
export const fetchSemanticModels = async (ontologyStandard) => {
    const sql = ontologyStandard ? `SELECT * FROM semantic_models WHERE ontology_standard = ?` : `SELECT * FROM semantic_models`;
    const rows = await db.query(sql, ontologyStandard ? [ontologyStandard] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { ontologyStandard: r.ontology_standard, ontologyPath: JSON.parse(r.ontology_path || '[]'), HDO_CURIE: r.hdo_curie })));
};
// --- 2. Agentic Memory Infrastructure ---
export const commitMemoryFragment = async (fragment) => {
    return heartbeatAggregator.addMemory(fragment);
};
export const getMemories = async (tier, agentId) => {
    let sql = `SELECT * FROM memory_fragments WHERE tier = ?`;
    const args = [tier];
    if (agentId) {
        sql += ` AND agent_id = ?`;
        args.push(agentId);
    }
    sql += ` ORDER BY timestamp DESC`;
    const rows = await db.query(sql, args);
    return rows.map(r => (Object.assign(Object.assign({}, r), { sessionId: r.session_id, agentId: r.agent_id, factCheckStatus: r.fact_check_status })));
};
// --- 3. Operational Guardrails & Audit ---
export const logEASLAction = async (log) => {
    return heartbeatAggregator.addAuditLog(log);
};
export const fetchAuditLogs = async (requestorId) => {
    const sql = requestorId ? `SELECT * FROM easl_audit_logs WHERE requestor_id = ? ORDER BY timestamp DESC` : `SELECT * FROM easl_audit_logs ORDER BY timestamp DESC`;
    const rows = await db.query(sql, requestorId ? [requestorId] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { requestorId: r.requestor_id, decisions: JSON.parse(r.decisions || '[]'), auditTrail: r.audit_trail_hash })));
};
// --- 4. Metadata Blueprint (Agentic Data Objects) ---
export const saveEntityDefinition = async (entity) => {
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
export const fetchEntityDefinitions = async (status) => {
    const sql = status ? `SELECT * FROM entity_definitions WHERE status = ?` : `SELECT * FROM entity_definitions`;
    const rows = await db.query(sql, status ? [status] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { apiName: r.api_name, sourceTable: r.source_table, primaryKey: r.primary_key, qualityScore: r.quality_score, tags: JSON.parse(r.tags || '[]'), metadata: JSON.parse(r.metadata || '{}') })));
};
export const saveFieldDefinition = async (field) => {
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
export const fetchFieldDefinitions = async (entityId) => {
    const rows = await db.query(`SELECT * FROM field_definitions WHERE entity_id = ?`, [entityId]);
    return rows.map(r => (Object.assign(Object.assign({}, r), { entityId: r.entity_id, apiName: r.api_name, dataType: r.data_type, isPii: Boolean(r.is_pii), nullable: Boolean(r.nullable), defaultValue: r.default_value, validationRule: r.validation_rule, glossaryTermId: r.glossary_term_id, semanticTag: r.semantic_tag })));
};
// --- 5. Entity Relationships ---
export const saveEntityRelationship = async (rel) => {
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
export const fetchEntityRelationships = async (entityId) => {
    const sql = entityId
        ? `SELECT * FROM entity_relationships WHERE source_entity_id = ? OR target_entity_id = ?`
        : `SELECT * FROM entity_relationships`;
    const rows = await db.query(sql, entityId ? [entityId, entityId] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { sourceEntityId: r.source_entity_id, targetEntityId: r.target_entity_id, joinKey: r.join_key })));
};
// --- 6. Metadata Store ---
// -- Versioning --
export const saveMetadataVersion = async (version) => {
    return db.execute(`
        INSERT INTO metadata_versions (id, target_id, target_type, change_type, changed_by, change_summary, previous_value, new_value)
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
export const fetchMetadataVersions = async (targetId) => {
    const rows = await db.query(`SELECT * FROM metadata_versions WHERE target_id = ? ORDER BY timestamp DESC`, [targetId]);
    return rows.map(r => (Object.assign(Object.assign({}, r), { targetId: r.target_id, targetType: r.target_type, changeType: r.change_type, changedBy: r.changed_by, changeSummary: r.change_summary, previousValue: r.previous_value, newValue: r.new_value })));
};
// -- Business Glossary --
export const saveGlossaryTerm = async (term) => {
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
export const fetchGlossaryTerms = async (domain) => {
    const sql = domain
        ? `SELECT * FROM business_glossary WHERE domain = ? ORDER BY term`
        : `SELECT * FROM business_glossary ORDER BY term`;
    const rows = await db.query(sql, domain ? [domain] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { synonyms: JSON.parse(r.synonyms || '[]'), relatedTerms: JSON.parse(r.related_terms || '[]') })));
};
// -- Data Quality Rules --
export const saveDataQualityRule = async (rule) => {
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
export const fetchDataQualityRules = async (entityId) => {
    const sql = entityId
        ? `SELECT * FROM data_quality_rules WHERE entity_id = ? ORDER BY dimension`
        : `SELECT * FROM data_quality_rules ORDER BY entity_id, dimension`;
    const rows = await db.query(sql, entityId ? [entityId] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { entityId: r.entity_id, fieldId: r.field_id, ruleName: r.rule_name, ruleExpression: r.rule_expression, currentScore: r.current_score, lastEvaluated: r.last_evaluated ? new Date(r.last_evaluated) : undefined })));
};
// -- Classification Tags --
export const saveClassificationTag = async (tag) => {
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
export const fetchClassificationTags = async (category) => {
    const sql = category
        ? `SELECT * FROM classification_tags WHERE category = ? ORDER BY label`
        : `SELECT * FROM classification_tags ORDER BY category, label`;
    const rows = await db.query(sql, category ? [category] : []);
    return rows.map(r => (Object.assign(Object.assign({}, r), { parentId: r.parent_id })));
};
//# sourceMappingURL=data.js.map