import { ContextNode, WorkspaceGuide, SemanticModel, MemoryFragment, OperationalAuditLog, EntityDefinition, FieldDefinition, EntityRelationship, MetadataVersion, BusinessGlossaryTerm, DataQualityRule, ClassificationTag } from "@/lib/domain/semantic-types";
/**
 * EASL Data Access Layer
 *
 * Provides methods for persistence and retrieval across context nodes,
 * agentic memory, audit logs, and the metadata store.
 */
export declare const saveContextNode: (node: ContextNode) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchContextNodes: (type?: ContextNode["type"]) => Promise<ContextNode[]>;
export declare const saveWorkspaceGuide: (guide: WorkspaceGuide) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchWorkspaceGuides: (topic?: string) => Promise<WorkspaceGuide[]>;
export declare const saveSemanticModel: (model: SemanticModel) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchSemanticModels: (ontologyStandard?: string) => Promise<SemanticModel[]>;
export declare const commitMemoryFragment: (fragment: MemoryFragment) => Promise<void>;
export declare const getMemories: (tier: MemoryFragment["tier"], agentId?: string) => Promise<MemoryFragment[]>;
export declare const logEASLAction: (log: OperationalAuditLog) => Promise<void>;
export declare const fetchAuditLogs: (requestorId?: string) => Promise<OperationalAuditLog[]>;
export declare const saveEntityDefinition: (entity: EntityDefinition) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchEntityDefinitions: (status?: EntityDefinition["status"]) => Promise<EntityDefinition[]>;
export declare const saveFieldDefinition: (field: FieldDefinition) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchFieldDefinitions: (entityId: string) => Promise<FieldDefinition[]>;
export declare const saveEntityRelationship: (rel: EntityRelationship) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchEntityRelationships: (entityId?: string) => Promise<EntityRelationship[]>;
export declare const saveMetadataVersion: (version: MetadataVersion) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchMetadataVersions: (targetId: string) => Promise<MetadataVersion[]>;
export declare const saveGlossaryTerm: (term: BusinessGlossaryTerm) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchGlossaryTerms: (domain?: string) => Promise<BusinessGlossaryTerm[]>;
export declare const saveDataQualityRule: (rule: DataQualityRule) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchDataQualityRules: (entityId?: string) => Promise<DataQualityRule[]>;
export declare const saveClassificationTag: (tag: ClassificationTag) => Promise<import("@/lib/db").ExecuteResult>;
export declare const fetchClassificationTags: (category?: string) => Promise<ClassificationTag[]>;
//# sourceMappingURL=data.d.ts.map