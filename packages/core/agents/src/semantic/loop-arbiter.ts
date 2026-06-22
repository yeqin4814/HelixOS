import { createMemoryGateway } from '../memory/gateway';
import { createLegacyUnifiedBrainAdapter } from '../memory/adapters/legacy-unified-brain-adapter';
import { createPostgresEpisodicAdapter } from '../memory/adapters/postgres-episodic-adapter';
import type { MemoryGateway } from '../memory/types';
import { resolveLocalUrl } from '../blackwell-optimize';
import { MemoryEventsRepository } from '@/packages/core/db/src/repositories/memory-events-repository';
import { Pool } from 'pg';

const TEAM_PERSONAS = {
    'Todd': 'Mission Architect & Technical Lead',
    'Ollie': 'Frontend Specialist & UI/UX Expert',
    'Rob': 'Backend Architect & Data Engineer',
    'David': 'Reviewer & QA Validator'
};

const MEMORY_GATEWAY_MODES = ['legacy-only', 'dual-write', 'gateway-first'] as const;

function requireUnifiedBrainBaseUrl(): string {
    const unifiedBrainUrl = process.env.UNIFIED_BRAIN_URL;
    if (!unifiedBrainUrl) {
        throw new Error('UNIFIED_BRAIN_URL must be set for loop-arbiter memory operations.');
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
        throw new Error('tenantId is required for loop-arbiter memory operations.');
    }
    return resolved;
}

let cachedLoopMemoryGateway: MemoryGateway | null = null;
let cachedLoopMemoryEventsRepository: MemoryEventsRepository | null = null;
let cachedLoopMemoryPool: Pool | null = null;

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

function getLoopMemoryGateway(): MemoryGateway {
    if (cachedLoopMemoryGateway) return cachedLoopMemoryGateway;

    const mode = resolveMemoryGatewayMode();

    const legacy = createLegacyUnifiedBrainAdapter({
        callLegacy: (method, payload) => callLegacyMcp(method, payload),
    });

    if (mode === 'gateway-first') {
        throw new Error('MEMORY_GATEWAY_MODE=gateway-first is not supported in loop-arbiter until read-capable modern adapters are enabled.');
    }

    const gatewayAdapter = mode === 'dual-write'
        ? createPostgresEpisodicAdapter(getLoopMemoryEventsRepository())
        : legacy;

    cachedLoopMemoryGateway = createMemoryGateway({
        mode,
        legacy,
        gateway: gatewayAdapter,
    });

    return cachedLoopMemoryGateway;
}

function getLoopMemoryEventsRepository(): MemoryEventsRepository {
    if (cachedLoopMemoryEventsRepository) return cachedLoopMemoryEventsRepository;

    const connectionString = process.env.POSTGRES_EPISODIC_URL;
    if (!connectionString) {
        throw new Error('POSTGRES_EPISODIC_URL must be set when MEMORY_GATEWAY_MODE=dual-write.');
    }

    if (!cachedLoopMemoryPool) {
        cachedLoopMemoryPool = new Pool({ connectionString });
    }

    cachedLoopMemoryEventsRepository = new MemoryEventsRepository(cachedLoopMemoryPool);
    return cachedLoopMemoryEventsRepository;
}

export class LoopArbiter {
    /**
     * Bootstraps the team in the Unified Brain if available.
     */
    async initializeTeam(tenantId: string): Promise<void> {
        console.log('[AGENT INFO] Bootstrapping Collective Team identities...');
        const resolvedTenantId = requireTenantId(tenantId);
        try {
            const gateway = getLoopMemoryGateway();
            for (const persona of Object.keys(TEAM_PERSONAS)) {
                await gateway.upsertMemoryNode({
                    tenantId: resolvedTenantId,
                    idempotencyKey: `Agent:${persona}`,
                    nodeType: 'Agent',
                    label: persona,
                    content: `Team persona ${persona}`,
                    metadata: { role: (TEAM_PERSONAS as any)[persona] }
                });
            }
        } catch {
            console.warn('[AGENT WARNING] Unified Brain MCP offline. Team initialized in Local Echo mode.');
        }
    }

    /**
     * Seeds a new mission into the memory graph.
     */
    async seedMission(id: string, title: string, description: string, sessionId: string, tenantId: string): Promise<string> {
        const missionId = `Mission:${id}`;
        console.log(`[AGENT INFO] Seeding Mission: ${missionId}`);
        const resolvedTenantId = requireTenantId(tenantId);
        
        try {
            const gateway = getLoopMemoryGateway();
            await gateway.upsertMemoryNode({
                tenantId: resolvedTenantId,
                idempotencyKey: missionId,
                nodeType: 'Mission',
                label: title,
                content: description,
                metadata: { sessionId, status: 'active', startedAt: new Date().toISOString() }
            });
        } catch {
            console.warn(`[AGENT WARNING] Failed to seed mission ${missionId} to Brain. Continuing locally.`);
        }
        
        return missionId;
    }

    /**
     * Records a turn taken by an agent during a mission.
     */
    async recordDeveloperTurn(agentName: string, missionId: string, filesChanged: string[], summary: string, tenantId: string): Promise<void> {
        const turnId = `Turn:${agentName}:${Date.now()}`;
        console.log(`[AGENT INFO] Recording Turn for ${agentName} in Mission ${missionId}`);
        const resolvedTenantId = requireTenantId(tenantId);

        try {
            const gateway = getLoopMemoryGateway();
            // 1. Create the Turn node
            await gateway.upsertMemoryNode({
                tenantId: resolvedTenantId,
                idempotencyKey: turnId,
                nodeType: 'DevTurn',
                label: `Dev Turn: ${agentName}`,
                content: summary,
                metadata: { filesTouched: filesChanged.join(','), timestamp: new Date().toISOString() }
            });

            await gateway.recordDecision({
                tenantId: resolvedTenantId,
                sessionId: missionId,
                agent: agentName,
                decisionText: `Turn ${turnId} recorded for mission ${missionId}; files: ${filesChanged.join(', ')}`,
                confidence: 0.8,
            });
        } catch {
            console.warn(`[AGENT WARNING] Memory persistence failed for turn ${turnId}.`);
        }
    }

    async getReviewContext(missionId: string, tenantId: string): Promise<any> {
        const resolvedTenantId = requireTenantId(tenantId);
        try {
            const gateway = getLoopMemoryGateway();
            return await gateway.traverseMemory({
                tenantId: resolvedTenantId,
                startNodeId: missionId,
                depth: 2
            });
        } catch {
            return { error: 'Brain offline', missionId };
        }
    }
}

export const loopArbiter = new LoopArbiter();
