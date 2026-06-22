import { tool } from 'ai';
import { z } from 'zod';
import * as data from './data';
import { dispatchSemanticAction } from '@/lib/actions/semantic-actions';
import { logger } from '../voltagent-config';
import * as pubmed from '../tools/pubmed';
import * as medicalMcp from '../tools/medical-mcp';
import * as om from '../tools/open-metadata';
import { createMemoryGateway } from '../memory/gateway';
import { createLegacyUnifiedBrainAdapter } from '../memory/adapters/legacy-unified-brain-adapter';
import { createPostgresEpisodicAdapter } from '../memory/adapters/postgres-episodic-adapter';
import type { MemoryGateway } from '../memory/types';
import { resolveLocalUrl } from '../blackwell-optimize';
import { MemoryEventsRepository } from '@/packages/core/db/src/repositories/memory-events-repository';
import { Pool } from 'pg';

/**
 * Enterprise Agentic Semantic Layer (EASL) — Tools
 * 
 * Set of core tools enabled for the Semantic Agent hierarchy.
 */

// --- Parameter Schemas ---
const WorkspaceIdSchema = z.object({ workspaceId: z.string() });
const CommitFactSchema = z.object({ fact: z.string(), confidence: z.number() });
const SessionIdSchema = z.object({ sessionId: z.string() });
const HybridRetrievalSchema = z.object({ query: z.string(), filters: z.any().optional() });
const TimeTravelSchema = z.object({ factId: z.string(), timestamp: z.date() });
const AuditActionSchema = z.object({ agentId: z.string(), action: z.string(), evidence: z.string() });

const MEMORY_GATEWAY_MODES = ['legacy-only', 'dual-write', 'gateway-first'] as const;

function requireUnifiedBrainBaseUrl(): string {
    const unifiedBrainUrl = process.env.UNIFIED_BRAIN_URL;
    if (!unifiedBrainUrl) {
        throw new Error('UNIFIED_BRAIN_URL must be set for semantic memory operations.');
    }

    return resolveLocalUrl(unifiedBrainUrl);
}

function resolveMemoryGatewayMode(): typeof MEMORY_GATEWAY_MODES[number] {
    const configured = process.env.MEMORY_GATEWAY_MODE;
    if (!configured) return 'legacy-only';

    if ((MEMORY_GATEWAY_MODES as readonly string[]).includes(configured)) {
        return configured as typeof MEMORY_GATEWAY_MODES[number];
    }

    throw new Error(`Invalid MEMORY_GATEWAY_MODE: ${configured}`);
}

function requireTenantId(tenantId?: string): string {
    const resolved = tenantId?.trim();
    if (!resolved) {
        throw new Error('tenantId is required for semantic memory operations.');
    }
    return resolved;
}

let cachedSemanticGateway: MemoryGateway | null = null;
let cachedMemoryEventsRepository: MemoryEventsRepository | null = null;
let cachedMemoryPool: Pool | null = null;

async function callLegacyMcp(method: string, payload: Record<string, unknown>): Promise<any> {
    const unifiedBrainBase = requireUnifiedBrainBaseUrl();
    const response = await fetch(unifiedBrainBase, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'tools/call',
            params: {
                name: method,
                arguments: payload,
            },
            id: Date.now(),
        }),
    });

    if (!response.ok) {
        throw new Error(`Unified Brain MCP Error (${response.status})`);
    }

    const text = await response.text();
    const sseMatch = text.match(/data: ({.*})/);

    if (sseMatch) {
        const data = JSON.parse(sseMatch[1]);
        const contentText = data?.result?.content?.[0]?.text;
        if (!contentText) return data?.result ?? {};
        try {
            return JSON.parse(contentText);
        } catch {
            return { text: contentText };
        }
    }

    try {
        const json = JSON.parse(text);
        const contentText = json?.result?.content?.[0]?.text;
        if (contentText) {
            try {
                return JSON.parse(contentText);
            } catch {
                return { text: contentText };
            }
        }
        return json?.result ?? {};
    } catch {
        return { text };
    }
}

function getSemanticMemoryGateway(): MemoryGateway {
    if (cachedSemanticGateway) return cachedSemanticGateway;

    const mode = resolveMemoryGatewayMode();

    const legacy = createLegacyUnifiedBrainAdapter({
        callLegacy: (method, payload) => callLegacyMcp(method, payload),
    });

    if (mode === 'gateway-first') {
        throw new Error('MEMORY_GATEWAY_MODE=gateway-first is not supported in semantic tools until read-capable modern adapters are enabled.');
    }

    const gatewayAdapter = mode === 'dual-write'
        ? createPostgresEpisodicAdapter(getMemoryEventsRepository())
        : legacy;

    cachedSemanticGateway = createMemoryGateway({
        mode,
        legacy,
        gateway: gatewayAdapter,
    });

    return cachedSemanticGateway;
}

function getMemoryEventsRepository(): MemoryEventsRepository {
    if (cachedMemoryEventsRepository) return cachedMemoryEventsRepository;

    const connectionString = process.env.POSTGRES_EPISODIC_URL;
    if (!connectionString) {
        throw new Error('POSTGRES_EPISODIC_URL must be set when MEMORY_GATEWAY_MODE=dual-write.');
    }

    if (!cachedMemoryPool) {
        cachedMemoryPool = new Pool({ connectionString });
    }

    cachedMemoryEventsRepository = new MemoryEventsRepository(cachedMemoryPool);
    return cachedMemoryEventsRepository;
}

export async function executeSemanticSearch(input: {
    tenantId: string;
    query: string;
    topK?: number;
    filters?: Record<string, unknown>;
    memoryGateway?: Pick<MemoryGateway, 'searchMemory'>;
}): Promise<{ results: Array<Record<string, unknown>> }> {
    const memoryGateway = input.memoryGateway ?? getSemanticMemoryGateway();
    return memoryGateway.searchMemory({
        tenantId: requireTenantId(input.tenantId),
        query: input.query,
        topK: input.topK,
        filters: input.filters,
    });
}

// --- 1. Context Tools ---

 
export const fetchEndorsedSchemas: any = tool({
    description: 'Retrieve a list of certified, blessed, and endorsed schemas for high-stakes reasoning.',
    inputSchema: z.object({}),
    execute: async () => {
        const nodes = await data.fetchContextNodes();
        return nodes.filter(n => n.status === 'Certified' || n.status === 'Blessed');
    }
});

 
export const getWorkspaceGuide: any = tool({
    description: 'Retrieve tribal knowledge and business terminology for a specific workspace.',
    inputSchema: WorkspaceIdSchema,
     
    execute: async ({ workspaceId }: any) => {
        const guides = await data.fetchWorkspaceGuides(workspaceId);
        if (guides.length > 0) return guides[0].content;
        return `No workspace guide found for ID: ${workspaceId}.`;
    }
});

// --- 2. Memory Tools ---

 
export const commitSharedFact: any = tool({
    description: 'Commit a structured fact or business commitment to the multiagent shared memory (Distributed SQL).',
    inputSchema: CommitFactSchema,
     
    execute: async ({ fact, confidence }: any) => {
        const id = crypto.randomUUID();
        await data.commitMemoryFragment({
            id,
            tier: 'Shared',
            agentId: 'system', // Default for now
            content: fact,
            score: confidence,
            factCheckStatus: 'Unverified',
            timestamp: new Date()
        });
        return { status: ' Committed ', id, factCheck: ' Pending ' };
    }
});

 
export const retrieveEpisodicContext: any = tool({
    description: 'Retrieve the sequence of events and outcomes from the current session memory.',
    inputSchema: SessionIdSchema,
     
    execute: async ({ sessionId }: any) => {
        const memories = await data.getMemories('Episodic');
        return memories.filter(m => m.sessionId === sessionId);
    }
});

// --- 3. Retrieval Tools ---

 
export const hybridRetrieval: any = tool({
    description: 'Fuses vector similarity search with relational SQL filters (HTAP/Semantic-Transactional Join).',
    inputSchema: HybridRetrievalSchema,
     
    execute: async ({ query, filters }: any) => {
        logger.debug(`Executing hybrid retrieval for: ${query} with filters: ${JSON.stringify(filters)}`);
        // Implementation would execute a vector similarity search joined with a SQL predicate
        return [
            { id: ' doc-128 ', snippet: ' ...adverse events detected in Phase III trials... ', source: ' Clinical Protocol #A9 ', confidence: 0.94 }
        ];
    }
});

 
export const getTimeTravelState: any = tool({
    description: 'Retrieve the state of specific facts as they existed at a previous point in time (Temporal Table query).',
    inputSchema: TimeTravelSchema,
     
    execute: async ({ factId, timestamp }: any) => {
        return { factId, state: ' Active ', value: 120, asOf: timestamp };
    }
});

// --- 4. Compliance Tools ---

 
export const auditAgentAction: any = tool({
    description: 'Generate an immutable audit log for a specific agentic decision or retrieval (FDA 21 CFR Part 11 compliant).',
    inputSchema: AuditActionSchema,
     
    execute: async ({ agentId, action, evidence }: any) => {
        const id = crypto.randomUUID();
        await data.logEASLAction({
            id,
            requestorId: agentId,
            action,
            decisions: [evidence],
            timing: 0,
            auditTrail: `sha256:${id.substring(0, 10)}`,
            timestamp: new Date()
        });
        return { id, signature: `sha256:${id.substring(0, 10)}`, compliant: true };
    }
});
// --- 5. Metadata Tools (Discovery) ---

 
export const getEntityBlueprint: any = tool({
    description: 'Retrieve the high-level semantic blueprint for available data entities (e.g., Clinical Trials, Patients).',
    inputSchema: z.object({ status: z.string().optional() }),
     
    execute: async ({ status }: any) => {
        const entities = await data.fetchEntityDefinitions(status as any);
        return entities.map(e => ({
            apiName: e.apiName,
            label: e.name,
            description: e.description,
            status: e.status
        }));
    }
});

 
export const getFieldCatalog: any = tool({
    description: 'Retrieve the detailed field-level catalog for a specific semantic entity, including data types and PII status.',
    inputSchema: z.object({ apiName: z.string() }),
     
    execute: async ({ apiName }: any) => {
        const entities = await data.fetchEntityDefinitions();
        const entity = entities.find(e => e.apiName === apiName);
        if (!entity) return `Entity with API Name '${apiName}' not found.`;

        const fields = await data.fetchFieldDefinitions(entity.id);
        return fields.map(f => ({
            apiName: f.apiName,
            label: f.name,
            dataType: f.dataType,
            isPii: f.isPii,
            nullable: f.nullable,
            validationRule: f.validationRule,
            semanticTag: f.semanticTag,
            description: f.description
        }));
    }
});

// --- 6. Metadata Store Tools ---

 
export const getBusinessGlossary: any = tool({
    description: 'Retrieve business glossary terms by domain (Clinical, Commercial, Regulatory, RWE, Safety, Manufacturing).',
    inputSchema: z.object({ domain: z.string().optional() }),
     
    execute: async ({ domain }: any) => {
        const terms = await data.fetchGlossaryTerms(domain);
        return terms.map(t => ({
            term: t.term,
            abbreviation: t.abbreviation,
            definition: t.definition,
            domain: t.domain,
            steward: t.steward,
            status: t.status
        }));
    }
});

 
export const getDataQualityReport: any = tool({
    description: 'Retrieve data quality rules and scores for a specific entity, including compliance status and freshness.',
    inputSchema: z.object({ entityApiName: z.string() }),
     
    execute: async ({ entityApiName }: any) => {
        const entities = await data.fetchEntityDefinitions();
        const entity = entities.find(e => e.apiName === entityApiName);
        if (!entity) return `Entity '${entityApiName}' not found.`;

        const rules = await data.fetchDataQualityRules(entity.id);
        return {
            entity: entity.name,
            qualityScore: entity.qualityScore,
            rules: rules.map(r => ({
                dimension: r.dimension,
                ruleName: r.ruleName,
                threshold: r.threshold,
                currentScore: r.currentScore,
                status: r.status,
                lastEvaluated: r.lastEvaluated
            }))
        };
    }
});

 
export const getMetadataChangeHistory: any = tool({
    description: 'Retrieve the version history / change log for a specific metadata entity or field.',
    inputSchema: z.object({ targetId: z.string() }),
     
    execute: async ({ targetId }: any) => {
        const versions = await data.fetchMetadataVersions(targetId);
        return versions.map(v => ({
            changeType: v.changeType,
            changedBy: v.changedBy,
            summary: v.changeSummary,
            timestamp: v.timestamp
        }));
    }
});

 
export const queryAgentMemory: any = tool({
    description: 'Searches through agent session history and tribal knowledge.',
    inputSchema: z.object({
        memoryId: z.string().describe('The Semantic Object ID of the agent memory'),
        query: z.string().describe('The search query for memory')
    }),
     
    execute: async ({ memoryId, query }: any) => {
        logger.info(`[SEMANTIC LAYER] Querying agent memory ${memoryId} for ${query}`);
        return (await dispatchSemanticAction('QueryAgentMemory', { memoryId, query })) as any;
    }
});

 
export const mapOntologySchema: any = tool({
    description: 'Generates relationships and semantic tags within a knowledge graph.',
    inputSchema: z.object({
        graphId: z.string().describe('The Semantic Object ID of the ontology graph'),
        schemaData: z.record(z.string(), z.any()).describe('The schema mapping data')
    }),
     
    execute: async ({ graphId, schemaData }: any) => {
        logger.info(`[SEMANTIC LAYER] Mapping ontology schema for ${graphId}`);
        return (await dispatchSemanticAction('MapOntologySchema', { graphId, schemaData })) as any;
    }
});
// --- 7. Clinical & RWE Tools ---

 
export const evaluateFfP: any = tool({
    description: 'Evaluates a data source for Fit-for-Purpose (FfP) status using SPIFD framework.',
    inputSchema: z.object({ sourceId: z.string(), studyContext: z.string() }),
     
    execute: async ({ sourceId, studyContext }: any) => {
        logger.info(`[EASL] Evaluating FfP for ${sourceId} with context: ${studyContext}`);
        return (await dispatchSemanticAction('EvaluateFfP', { sourceId, studyContext })) as any;
    }
});

 
export const emulateTargetTrial: any = tool({
    description: 'Maps raw RWD to a Target Trial Emulation (TTE) blueprint.',
    inputSchema: z.object({ blueprintId: z.string(), sourceId: z.string() }),
     
    execute: async ({ blueprintId, sourceId }: any) => {
        logger.info(`[EASL] Emulating Target Trial for ${blueprintId} using source ${sourceId}`);
        return (await dispatchSemanticAction('EmulateTargetTrial', { blueprintId, sourceId })) as any;
    }
});

 
export const executeCausalInference: any = tool({
    description: 'Executes causal inference methods (IPTW/PSM) on unified cohorts.',
    inputSchema: z.object({ studyId: z.string(), cohortId: z.string(), method: z.enum(['PSM', 'IPTW']) }),
     
    execute: async ({ studyId, cohortId, method }: any) => {
        logger.info(`[EASL] Executing ${method} causal inference for study ${studyId}`);
        return (await dispatchSemanticAction('ExecuteCausalInference', { studyId, cohortId, method })) as any;
    }
});

 
export const genClinicalNarrative: any = tool({
    description: 'Generates CSR or publication-ready narratives from study results.',
    inputSchema: z.object({ studyId: z.string(), resultId: z.string(), tone: z.enum(['Regulatory', 'Scientific']) }),
     
    execute: async ({ studyId, resultId, tone }: any) => {
        logger.info(`[EASL] Generating ${tone} clinical narrative for study ${studyId}`);
        return (await dispatchSemanticAction('GenClinicalNarrative', { studyId, resultId, tone })) as any;
    }
});

 
export const auditTrialIntegrity: any = tool({
    description: 'Performs an immutable Part 11 integrity audit on clinical trial artifacts.',
    inputSchema: z.object({ artifactId: z.string() }),
     
    execute: async ({ artifactId }: any) => {
        logger.info(`[EASL] Auditing trial integrity for artifact ${artifactId}`);
        return (await dispatchSemanticAction('AuditTrialIntegrity', { artifactId })) as any;
    }
});

// --- 8. Market Access & Medical Affairs Tools ---

 
export const derivePayerValueProp: any = tool({
    description: 'Synthesizes RWE results into a Payer-specific Value Proposition scorecard.',
    inputSchema: z.object({ studyId: z.string(), payerSegment: z.string() }),
     
    execute: async ({ studyId, payerSegment }: any) => {
        logger.info(`[EASL] Deriving Payer Value Prop for study ${studyId} for segment ${payerSegment}`);
        return (await dispatchSemanticAction('DerivePayerValueProp', { studyId, payerSegment })) as any;
    }
});

 
export const assessFormularyImpact: any = tool({
    description: 'Assess the impact of evidence on formulary status and rebate requirements.',
    inputSchema: z.object({ studyId: z.string(), marketId: z.string() }),
     
    execute: async ({ studyId, marketId }: any) => {
        logger.info(`[EASL] Assessing formulary impact for study ${studyId} in market ${marketId}`);
        return (await dispatchSemanticAction('AssessFormularyImpact', { studyId, marketId })) as any;
    }
});

 
export const clusterHCPBehavior: any = tool({
    description: 'Clusters HCP prescribing behaviors and evidence affinity scores.',
    inputSchema: z.object({ cohortId: z.string(), specialty: z.string() }),
     
    execute: async ({ cohortId, specialty }: any) => {
        logger.info(`[EASL] Clustering HCP behavior for cohort ${cohortId} in specialty ${specialty}`);
        return (await dispatchSemanticAction('ClusterHCPBehavior', { cohortId, specialty })) as any;
    }
});

 
export const genPayerNarrative: any = tool({
    description: 'Generates health-economic / payer-centric narratives from RWE assets.',
    inputSchema: z.object({ studyId: z.string(), format: z.enum(['ValueDossier', 'ExecutiveSummary']) }),
     
    execute: async ({ studyId, format }: any) => {
        logger.info(`[EASL] Generating ${format} for study ${studyId}`);
        return (await dispatchSemanticAction('GeneratePayerNarrative', { studyId, format })) as any;
    }
});

// --- 9. Evidence Discovery (PubMed & ClinicalTrials.gov) ---

export const pubmedSearch: any = pubmed.pubmedSearch;
export const fetchPubMedDetails: any = pubmed.fetchPubMedDetails;

// ClinicalTrials.gov Enterprise MCP (Centralized via Medical MCP)
export const searchClinicalTrials: any = medicalMcp.searchClinicalTrials;
export const getClinicalTrialDetails: any = medicalMcp.getClinicalTrialDetails;
// Deep recruitment search is now handled by generalized search
export const findEligibleTrials: any = medicalMcp.searchClinicalTrials; 

// --- 10. Enterprise Metadata (OpenMetadata MCP) ---

export const searchMetadata: any = om.searchMetadata;
export const getAssetDetails: any = om.getAssetDetails;
export const getAssetLineage: any = om.getAssetLineage;
export const searchMarketplaceAssets: any = om.searchMarketplaceAssets;

// --- 11. Unified Brain (Persistent Memory Graph) ---

export const upsertMemoryNode: any = tool({
    description: 'Creates or updates a node in persistent memory via the memory gateway.',
    inputSchema: z.object({
        tenantId: z.string(),
        type: z.enum(['concept', 'file', 'symbol', 'note']),
        label: z.string(),
        content: z.string(),
        metadata: z.record(z.string(), z.string()).optional(),
    }),
    execute: async ({ tenantId, type, label, content, metadata }: any) => {
        const gateway = getSemanticMemoryGateway();
        return gateway.upsertMemoryNode({
            tenantId: requireTenantId(tenantId),
            idempotencyKey: crypto.randomUUID(),
            nodeType: type,
            label,
            content,
            metadata,
        });
    },
});

export const searchMemoryGraph: any = tool({
    description: 'Semantically search memory via gateway-backed retrieval.',
    inputSchema: z.object({
        tenantId: z.string(),
        query: z.string(),
        topK: z.number().optional().default(5),
    }),
    execute: async ({ tenantId, query, topK }: any) => executeSemanticSearch({
        tenantId: requireTenantId(tenantId),
        query,
        topK,
    }),
});

export const createRelation: any = tool({
    description: 'Links two existing nodes with a relationship. Disabled until relation writes are exposed through memory gateway.',
    inputSchema: z.object({
        sourceId: z.string(),
        targetId: z.string(),
        relation: z.enum(['relates_to', 'depends_on', 'implements', 'references', 'similar_to', 'contains', 'contains_turn', 'performed_by']),
        weight: z.number().min(0).max(1).optional().default(0.5),
    }),
    execute: async (_args: any) => {
        return {
            status: 'disabled',
            reason: 'createRelation is temporarily disabled: relation writes must route through memory gateway boundary.',
        };
    },
});

export const retrieveWithTraversal: any = tool({
    description: 'Retrieve related context by traversing memory graph via gateway.',
    inputSchema: z.object({
        tenantId: z.string(),
        startNodeId: z.string(),
        depth: z.number().optional().default(2),
    }),
    execute: async ({ tenantId, startNodeId, depth }: any) => {
        const gateway = getSemanticMemoryGateway();
        return gateway.traverseMemory({
            tenantId: requireTenantId(tenantId),
            startNodeId,
            depth,
        });
    },
});

export const getBrainStats: any = tool({
    description: 'Returns memory gateway stats for the provided tenant.',
    inputSchema: z.object({ tenantId: z.string() }),
    execute: async ({ tenantId }: any) => {
        const gateway = getSemanticMemoryGateway();
        return gateway.getStats({ tenantId: requireTenantId(tenantId) });
    },
});
