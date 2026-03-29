/**
 * AI Ontology — Bounded Context
 *
 * Defines all semantic objects and actions related to AI model governance,
 * benchmarking, agent orchestration, and platform intelligence.
 *
 * Split from the monolithic semantic-registry.ts (Finding F4).
 */

import type { OntologyObjectType, OntologyActionType, OntologyObject, OntologyAction } from './types';

// ─── Object Types ──────────────────────────────────────────────────────────────

export const AI_OBJECT_TYPES: OntologyObjectType[] = [
    'SearchIndex',
    'CatalogAsset',
    'OntologyGraph',
    'AgentMemory',
    'ModelBenchmark',
    'AgenticLeaderboard',
    'UnifiedBrain',
];

// ─── Objects ───────────────────────────────────────────────────────────────────

export const AI_OBJECTS: OntologyObject[] = [
    { id: 'obj-1501', type: 'SearchIndex', name: 'Enterprise Search Index', schemaRefs: ['sys_search'] },
    { id: 'obj-1601', type: 'CatalogAsset', name: 'Federated Catalog Asset', schemaRefs: ['sys_catalog'] },
    { id: 'obj-1701', type: 'OntologyGraph', name: 'Semantic Knowledge Graph', schemaRefs: ['sys_ontology'] },
    { id: 'obj-1801', type: 'AgentMemory', name: 'Agent Interaction Memory', schemaRefs: ['sys_memory'] },
    { id: 'obj-3901', type: 'ModelBenchmark', name: 'Helix Clinical LLM Benchmark v1', schemaRefs: ['sys_model_metrics'] },
    { id: 'obj-4001', type: 'AgenticLeaderboard', name: 'Global RWD Research Leaderboard', schemaRefs: ['sys_agent_ranks'] },
    { id: 'obj-5001', type: 'UnifiedBrain', name: 'Persistent Multi-Agent Memory Graph', schemaRefs: ['sys_brain'] },
];

// ─── Actions ───────────────────────────────────────────────────────────────────

export const AI_ACTIONS: OntologyAction[] = [
    { id: 'action-discover-asset', type: 'DiscoverCatalogAsset', description: 'Crawls and discovers new assets within internal data lakes.', boundObjectType: 'CatalogAsset', requiredPermissions: ['read:catalog'] },
    { id: 'action-tune-index', type: 'TuneSearchIndex', description: 'Tunes ranking weights and embeddings for semantic search.', boundObjectType: 'SearchIndex', requiredPermissions: ['write:search'] },
    { id: 'action-federate-catalog', type: 'FederateExternalCatalog', description: 'Searches integrated external catalog sources via federation.', boundObjectType: 'CatalogAsset', requiredPermissions: ['read:catalog'] },
    { id: 'action-query-memory', type: 'QueryAgentMemory', description: 'Searches through agent session history and tribal knowledge.', boundObjectType: 'AgentMemory', requiredPermissions: ['read:memory'] },
    { id: 'action-map-ontology', type: 'MapOntologySchema', description: 'Generates relationships and semantic tags within a knowledge graph.', boundObjectType: 'OntologyGraph', requiredPermissions: ['write:ontology'] },
    { id: 'action-hybrid-retrieval', type: 'ExecuteHybridRetrieval', description: 'Conducts a hybrid lexical and semantic search across the ontology.', boundObjectType: 'OntologyGraph', requiredPermissions: ['read:ontology'] },
    { id: 'action-benchmark-model', type: 'BenchmarkModel', description: 'Runs standard and proprietary benchmarks against an AI model.', boundObjectType: 'ModelBenchmark', requiredPermissions: ['write:ai_benchmarks'] },
    { id: 'action-select-optimal-agent', type: 'SelectOptimalAgent', description: 'Dynamically selects the best model/agent pair for a semantic task.', boundObjectType: 'AgenticLeaderboard', requiredPermissions: ['read:ai_benchmarks'] },
    { id: 'action-recommend-model-objective', type: 'RecommendModelByObjective', description: 'Recommends models based on specific R&D or Commercial objectives.', boundObjectType: 'AgenticLeaderboard', requiredPermissions: ['read:ai_benchmarks'] },
    { id: 'action-query-model-guardrails', type: 'QueryModelGuardrails', description: 'Queries the clinical safety and privacy guardrails for a model.', boundObjectType: 'ModelBenchmark', requiredPermissions: ['read:ai_benchmarks'] },
    { id: 'action-get-model-leaderboard', type: 'GetModelLeaderboard', description: 'Fetches the current leaderboard of all registered AI models.', boundObjectType: 'AgenticLeaderboard', requiredPermissions: ['read:ai_benchmarks'] },
    { id: 'action-compare-models', type: 'CompareModelsByPerformance', description: 'Generates a side-by-side performance matrix for AI models.', boundObjectType: 'ModelBenchmark', requiredPermissions: ['read:ai_benchmarks'] },
    { id: 'action-upsert-brain-node', type: 'UpsertBrainNode', description: 'Adds or updates a semantic node in the Unified Brain memory graph.', boundObjectType: 'UnifiedBrain', requiredPermissions: ['write:brain'] },
    { id: 'action-search-brain', type: 'SearchBrainMemory', description: 'Returns relevant context from the persistent memory graph using semantic search.', boundObjectType: 'UnifiedBrain', requiredPermissions: ['read:brain'] },
    { id: 'action-traverse-brain', type: 'TraverseBrainGraph', description: 'Explores semantic relationships within the Unified Brain to discover linked context.', boundObjectType: 'UnifiedBrain', requiredPermissions: ['read:brain'] },
];
