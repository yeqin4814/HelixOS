import { beforeEach, describe, expect, it, vi } from 'vitest';

import { initializeResearchDB } from '@/lib/actions/research/init-db';
import { createNativeNotebook } from '@/lib/actions/research/native-notebook-actions';
import {
  listScreeningState,
  rerunSynthesisFromScreening,
  saveScreeningDecision,
} from '@/lib/actions/research/screening-actions';

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

describe('research screening actions', () => {
  beforeEach(async () => {
    await initializeResearchDB();
  });

  it('persists a screening decision and returns the saved row', async () => {
    const notebook = await createNativeNotebook('Screening Notebook');
    expect(notebook.success).toBe(true);
    if (!notebook.success || !notebook.data) {
      throw new Error(notebook.error || 'Notebook creation failed');
    }

    const result = await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-001',
      sourceType: 'pubmed',
      decision: 'include',
      relevanceScore: 4.5,
      explanation: 'Strong match to the query.',
      supportingQuote: 'This trial directly addresses the intervention.',
    });

    expect(result.success).toBe(true);
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Decision save failed');
    }

    expect(result.data).toMatchObject({
      notebookId: notebook.data.id,
      sourceId: 'src-001',
      decision: 'include',
      relevanceScore: 4.5,
      supportingQuote: 'This trial directly addresses the intervention.',
      explanation: 'Strong match to the query.',
    });
  });

  it('lists screening state with methods snapshot counts', async () => {
    const notebook = await createNativeNotebook('Methods Notebook');
    expect(notebook.success).toBe(true);
    if (!notebook.success || !notebook.data) {
      throw new Error(notebook.error || 'Notebook creation failed');
    }

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-a',
      sourceType: 'pubmed',
      decision: 'include',
      relevanceScore: 4.6,
      explanation: 'Relevant.',
    });

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-b',
      sourceType: 'pmc',
      decision: 'exclude',
      relevanceScore: 1.8,
      explanation: 'Not relevant.',
    });

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-c',
      sourceType: 'pubmed',
      decision: 'needs_review',
      relevanceScore: 3.0,
      explanation: 'Borderline relevance.',
    });

    const result = await listScreeningState(notebook.data.id);
    expect(result.success).toBe(true);
    if (!result.success || !result.data) {
      throw new Error(result.error || 'List screening state failed');
    }

    expect(result.data.decisions).toHaveLength(3);
    expect(result.data.methodsSnapshot).toMatchObject({
      includedCount: 1,
      excludedCount: 1,
      needsReviewCount: 1,
      includedSourceIds: ['src-a'],
    });
  });

  it('returns empty state for a new notebook', async () => {
    const notebook = await createNativeNotebook('Empty Notebook');
    expect(notebook.success).toBe(true);
    if (!notebook.success || !notebook.data) {
      throw new Error(notebook.error || 'Notebook creation failed');
    }

    const result = await listScreeningState(notebook.data.id);
    expect(result.success).toBe(true);
    if (!result.success || !result.data) {
      throw new Error(result.error || 'List screening state failed');
    }

    expect(result.data.decisions).toEqual([]);
    expect(result.data.methodsSnapshot).toMatchObject({
      includedCount: 0,
      excludedCount: 0,
      needsReviewCount: 0,
      includedSourceIds: [],
    });
  });

  it('blocks rerun when no included sources exist', async () => {
    const notebook = await createNativeNotebook('Blocked Rerun Notebook');
    expect(notebook.success).toBe(true);
    if (!notebook.success || !notebook.data) {
      throw new Error(notebook.error || 'Notebook creation failed');
    }

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-x',
      sourceType: 'pubmed',
      decision: 'exclude',
      relevanceScore: 1.2,
      explanation: 'Not relevant.',
    });

    const result = await rerunSynthesisFromScreening({ notebookId: notebook.data.id });
    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error('Expected rerun to fail');
    }

    expect(result.error).toContain('No included sources');
  });

  it('skips rerun when included source membership has not changed', async () => {
    const notebook = await createNativeNotebook('Skip Rerun Notebook');
    expect(notebook.success).toBe(true);
    if (!notebook.success || !notebook.data) {
      throw new Error(notebook.error || 'Notebook creation failed');
    }

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-y',
      sourceType: 'pubmed',
      decision: 'include',
      relevanceScore: 4.2,
      explanation: 'Relevant.',
    });

    const first = await rerunSynthesisFromScreening({ notebookId: notebook.data.id });
    expect(first.success).toBe(true);
    if (!first.success || !first.data) {
      throw new Error(first.error || 'First rerun failed');
    }
    expect(first.data.status).toBe('rerun');

    const second = await rerunSynthesisFromScreening({ notebookId: notebook.data.id });
    expect(second.success).toBe(true);
    if (!second.success || !second.data) {
      throw new Error(second.error || 'Second rerun failed');
    }
    expect(second.data.status).toBe('skipped');
  });

  it('reruns synthesis when included source membership changes', async () => {
    const notebook = await createNativeNotebook('Changed Membership Notebook');
    expect(notebook.success).toBe(true);
    if (!notebook.success || !notebook.data) {
      throw new Error(notebook.error || 'Notebook creation failed');
    }

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-1',
      sourceType: 'pubmed',
      decision: 'include',
      relevanceScore: 4.0,
      explanation: 'First include.',
    });

    const first = await rerunSynthesisFromScreening({ notebookId: notebook.data.id });
    expect(first.success).toBe(true);
    if (!first.success || !first.data) {
      throw new Error(first.error || 'First rerun failed');
    }
    expect(first.data.status).toBe('rerun');

    await saveScreeningDecision({
      notebookId: notebook.data.id,
      sourceId: 'src-2',
      sourceType: 'pmc',
      decision: 'include',
      relevanceScore: 4.8,
      explanation: 'Second include.',
      supportingQuote: 'New evidence expands the included set.',
    });

    const second = await rerunSynthesisFromScreening({ notebookId: notebook.data.id });
    expect(second.success).toBe(true);
    if (!second.success || !second.data) {
      throw new Error(second.error || 'Second rerun failed');
    }

    expect(second.data?.status).toBe('rerun');
    expect(second.data?.includedSourceIds?.sort()).toEqual(['src-1', 'src-2'].sort());
  });
});
