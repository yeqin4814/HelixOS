import { generateText, LanguageModel } from 'ai';
import { fastModel, logger } from '../voltagent-config';
import { memoryService } from './memory-service';
import { MemoryFragment } from '../../domain/semantic-types';

/**
 * MemoryConsolidationEngine — The "Distillation" layer.
 * 
 * Takes high-frequency 'Episodic' memories (logs, event streams)
 * and distills them into durable 'LongTerm' semantic facts.
 */
export class MemoryConsolidationEngine {
    
    /**
     * Consolidates session episodes into long-term knowledge.
     */
    public async consolidateSession(sessionId: string): Promise<number> {
        logger.info(`[Memory] Starting consolidation for session: ${sessionId}`);

        // 1. Fetch episodic context
        const episodes = await memoryService.getSessionEpisodes(sessionId);
        if (episodes.length < 3) {
            logger.info(`[Memory] Insufficient episodes (${episodes.length}) to consolidate.`);
            return 0;
        }

        // 2. Format context for LLM
        const logContent = episodes
            .map(e => `[${e.agentId}] ${e.content}`)
            .join('\n');

        // 3. Ask LLM to distill
        try {
            const { text } = await generateText({
                model: fastModel as LanguageModel,
                system: `You are the Helios Memory Tiering Engine. 
                        Your job is to read "Episodic" logs from a data platform session 
                        and distill them into "LongTerm" semantic facts.
                        Rules:
                        - Only include HIGHLY durable facts.
                        - Ignore transient connectivity blips unless they form a pattern.
                        - Format as concise bullet points.
                        - Output ONLY the facts, one per line.`,
                prompt: `Consolidate these logs into durable semantic facts:\n\n${logContent}`,
                temperature: 0.1
            });

            const facts = text.split('\n').map(f => f.trim()).filter(f => f.length > 5);
            logger.info(`[Memory] Distilled ${facts.length} facts from ${episodes.length} episodes.`);

            // 4. Record LongTerm memories
            for (const fact of facts) {
                await memoryService.record({
                    tier: 'LongTerm',
                    agentId: 'semantic', // The semantic agent owns consolidated knowledge
                    content: fact,
                    score: 0.9,
                    factCheckStatus: 'Verified',
                    sessionId: sessionId
                });
            }

            return facts.length;

        } catch (error) {
            logger.error(`[Memory] Consolidation failed: ${error}`);
            return 0;
        }
    }
}

export const memoryConsolidationEngine = new MemoryConsolidationEngine();
