'use server';

import { SynthesisSummary } from '@/types/research';
import { logger } from '@/lib/agents/voltagent-config';

// In-memory storage for syntheses (in production, this would use a database)
const synthesesStore = new Map<string, SynthesisSummary & { notebookId: string }>();

/**
 * Save a synthesis to persistent storage
 */
export async function saveSynthesis(
  synthesis: SynthesisSummary,
  notebookId: string
): Promise<string> {
  try {
    const id = synthesis.id || `synth_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const withId = { ...synthesis, id };

    // Store in memory (TODO: migrate to database)
    synthesesStore.set(id, { ...withId, notebookId });

    logger.info(`[SYNTHESIS] Saved synthesis ${id} for notebook ${notebookId}`);
    return id;
  } catch (error: any) {
    logger.error(`[SYNTHESIS] Failed to save synthesis: ${error.message}`);
    throw error;
  }
}

/**
 * Retrieve a synthesis by ID
 */
export async function getSynthesis(id: string): Promise<SynthesisSummary | null> {
  try {
    const stored = synthesesStore.get(id);
    if (!stored) {
      return null;
    }

    // Return without the notebookId (internal field)
    const { notebookId: _, ...synthesis } = stored;
    return synthesis;
  } catch (error: any) {
    logger.error(`[SYNTHESIS] Failed to get synthesis: ${error.message}`);
    throw error;
  }
}

/**
 * List all syntheses for a notebook
 */
export async function listSyntheses(notebookId: string): Promise<SynthesisSummary[]> {
  try {
    const syntheses: SynthesisSummary[] = [];
    for (const [_, stored] of synthesesStore.entries()) {
      if (stored.notebookId === notebookId) {
        const { notebookId: _, ...synthesis } = stored;
        syntheses.push(synthesis);
      }
    }
    return syntheses;
  } catch (error: any) {
    logger.error(`[SYNTHESIS] Failed to list syntheses: ${error.message}`);
    throw error;
  }
}

/**
 * Delete a synthesis by ID
 */
export async function deleteSynthesis(id: string): Promise<boolean> {
  try {
    const deleted = synthesesStore.delete(id);
    if (deleted) {
      logger.info(`[SYNTHESIS] Deleted synthesis ${id}`);
    }
    return deleted;
  } catch (error: any) {
    logger.error(`[SYNTHESIS] Failed to delete synthesis: ${error.message}`);
    throw error;
  }
}

/**
 * Calculates a confidence score for a finding based on weighted discovery metrics.
 */
export function calculateFindingConfidence(analytics: any): number {
    if (!analytics || !analytics.weights) return 0.5;
    const { weights } = analytics;
    const score = (weights.recency * 0.3) + (weights.authority * 0.4) + (weights.semantic_fit * 0.3);
    return Math.min(Math.max(score, 0), 1);
}

/**
 * Detects if a new finding contradicts or updates an existing finding.
 */
export function detectSupersession(newFinding: any, existingFindings: any[]): string | undefined {
    const matchingEntity = existingFindings.find(e => 
        e.entities.some((ent: string) => newFinding.entities.includes(ent)) &&
        e.title.toLowerCase().includes(newFinding.title.toLowerCase().split(' ')[0])
    );

    if (matchingEntity && (newFinding.year || 0) > (matchingEntity.year || 0)) {
        return matchingEntity.id;
    }
    return undefined;
}
