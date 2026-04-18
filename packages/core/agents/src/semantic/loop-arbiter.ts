import { unifiedBrain } from '../tools/unified-brain';

const TEAM_PERSONAS = {
    'Todd': 'Mission Architect & Technical Lead',
    'Ollie': 'Frontend Specialist & UI/UX Expert',
    'Rob': 'Backend Architect & Data Engineer',
    'David': 'Reviewer & QA Validator'
};

export class LoopArbiter {
    /**
     * Bootstraps the team in the Unified Brain if available.
     */
    async initializeTeam(): Promise<void> {
        console.log('[AGENT INFO] Bootstrapping Collective Team identities...');
        try {
            for (const persona of Object.keys(TEAM_PERSONAS)) {
                await unifiedBrain.upsertMemoryNode({
                    id: `Agent:${persona}`,
                    label: persona,
                    type: 'Agent',
                    properties: { role: (TEAM_PERSONAS as any)[persona] }
                });
            }
        } catch (error) {
            console.warn('[AGENT WARNING] Unified Brain MCP offline. Team initialized in Local Echo mode.');
        }
    }

    /**
     * Seeds a new mission into the memory graph.
     */
    async seedMission(id: string, title: string, description: string, sessionId: string): Promise<string> {
        const missionId = `Mission:${id}`;
        console.log(`[AGENT INFO] Seeding Mission: ${missionId}`);
        
        try {
            await unifiedBrain.upsertMemoryNode({
                id: missionId,
                label: title,
                type: 'Mission',
                properties: { description, sessionId, status: 'active', startedAt: new Date().toISOString() }
            });
        } catch (error) {
            console.warn(`[AGENT WARNING] Failed to seed mission ${missionId} to Brain. Continuing locally.`);
        }
        
        return missionId;
    }

    /**
     * Records a turn taken by an agent during a mission.
     */
    async recordDeveloperTurn(agentName: string, missionId: string, filesChanged: string[], summary: string): Promise<void> {
        const turnId = `Turn:${agentName}:${Date.now()}`;
        console.log(`[AGENT INFO] Recording Turn for ${agentName} in Mission ${missionId}`);

        try {
            // 1. Create the Turn node
            await unifiedBrain.upsertMemoryNode({
                id: turnId,
                label: `Dev Turn: ${agentName}`,
                type: 'DevTurn',
                properties: { summary, filesTouched: filesChanged.join(','), timestamp: new Date().toISOString() }
            });

            // 2. Link Turn to Mission
            await unifiedBrain.createRelation({
                sourceId: missionId,
                targetId: turnId,
                relation: 'contains_turn'
            });

            // 3. Link Turn to Agent
            await unifiedBrain.createRelation({
                sourceId: `Agent:${agentName}`,
                targetId: turnId,
                relation: 'performed_by'
            });

            // 4. Link to Files
            for (const file of filesChanged) {
                await unifiedBrain.createRelation({
                    sourceId: turnId,
                    targetId: `File:${file}`, // Ideally these file nodes exist or are created
                    relation: 'implements'
                });
            }
        } catch (error) {
            console.warn(`[AGENT WARNING] Memory persistence failed for turn ${turnId}.`);
        }
    }

    async getReviewContext(missionId: string): Promise<any> {
        try {
            return await unifiedBrain.retrieveWithTraversal({
                startNodeId: missionId,
                depth: 2
            });
        } catch (error) {
            return { error: 'Brain offline', missionId };
        }
    }
}

export const loopArbiter = new LoopArbiter();
