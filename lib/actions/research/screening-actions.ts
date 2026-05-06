"use server"

import { revalidatePath } from 'next/cache';

import { needsSynthesisRerun, ScreeningDecisionValue } from '@/lib/actions/research/screening-decision';
import { notebookService } from '@/lib/services/research/notebook-service';

const DEFAULT_QUERY = 'Research notebook screening';

type SaveScreeningDecisionInput = {
  notebookId: string;
  sourceId: string;
  sourceType: string;
  decision: ScreeningDecisionValue;
  relevanceScore: number;
  supportingQuote?: string;
  explanation: string;
  query?: string;
};

export async function saveScreeningDecision(input: SaveScreeningDecisionInput) {
  try {
    const result = await notebookService.saveScreeningDecision({
      ...input,
      query: input.query || DEFAULT_QUERY,
    });
    revalidatePath('/research-notebook');
    return { success: true as const, data: result.decision };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[ACTION] Failed to save screening decision:', message);
    return { success: false as const, error: message };
  }
}

export async function listScreeningState(notebookId: string) {
  try {
    const result = await notebookService.listScreeningState(notebookId);
    return { success: true as const, data: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[ACTION] Failed to list screening state:', message);
    return { success: false as const, error: message };
  }
}

export async function rerunSynthesisFromScreening({ notebookId }: { notebookId: string }) {
  try {
    const state = await notebookService.listScreeningState(notebookId);
    const includedSourceIds = state.methodsSnapshot.includedSourceIds;

    if (includedSourceIds.length === 0) {
      return { success: false as const, error: 'No included sources available for synthesis rerun' };
    }

    const shouldRerun = needsSynthesisRerun(
      state.methodsSnapshot.lastRerunSourceIds || [],
      includedSourceIds,
    );

    if (!shouldRerun) {
      return {
        success: true as const,
        data: {
          status: 'skipped' as const,
          includedSourceIds,
          methodsSnapshot: state.methodsSnapshot,
        },
      };
    }

    const methodsSnapshot = await notebookService.markScreeningRerun(
      notebookId,
      includedSourceIds,
      state.methodsSnapshot.query || DEFAULT_QUERY,
    );

    revalidatePath('/research-notebook');
    return {
      success: true as const,
      data: {
        status: 'rerun' as const,
        includedSourceIds,
        methodsSnapshot,
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[ACTION] Failed to rerun synthesis from screening:', message);
    return { success: false as const, error: message };
  }
}
