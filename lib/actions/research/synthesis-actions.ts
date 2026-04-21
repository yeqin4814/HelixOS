'use server';

import { SynthesisSummary } from '@/types/research';
import { logger } from '@/packages/core/agents/src/voltagent-config';
import { calculateFindingConfidence, detectSupersession } from "./research-scoring";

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

// Utility functions removed from "use server" re-export.
// Import directly from ./research-scoring instead.


