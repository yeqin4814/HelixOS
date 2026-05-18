'use server';

import { revalidatePath } from 'next/cache';

import { notebookService } from '@/lib/services/research/notebook-service';
import {
  deleteWikiEmbedding,
  fetchWikiEmbedding,
  storeWikiEmbedding,
} from '@/lib/vectors/wiki-embeddings-store';
import type { FindingCard, WikiSection, NonEmptyArray } from '@helix/core-domain';
import { isValidWikiSection } from '@helix/core-domain';

function toNonEmptyArray<T>(values: T[]): NonEmptyArray<T> | undefined {
  return values.length > 0 ? [values[0], ...values.slice(1)] : undefined;
}

function buildValidationCandidate(section: Partial<WikiSection>): Partial<WikiSection> {
  return {
    ...section,
    id: section.id || 'pending-validation',
    title: section.title || 'Untitled Section',
    content: section.content || '',
    sourceIds:
      Array.isArray(section.sourceIds) && section.sourceIds.length > 0
        ? toNonEmptyArray(section.sourceIds)
        : undefined,
    updatedAt: section.updatedAt || new Date(),
  };
}

export async function saveWikiSection(
  notebookId: string,
  section: Partial<WikiSection>,
): Promise<{ success: boolean; sectionId?: string; error?: string }> {
  try {
    const notebook = await notebookService.getNotebook(notebookId);
    if (!notebook) {
      return { success: false, error: 'Notebook not found' };
    }

    const candidate = buildValidationCandidate(section);
    if (!isValidWikiSection(candidate)) {
      return { success: false, error: 'Section must have at least one source' };
    }

    const savedSection = await notebookService.updateWikiSection(notebookId, section);
    const embeddingResult = await storeWikiEmbedding(savedSection.id, savedSection.content, 'WIKI_SECTION');

    if (!embeddingResult.success) {
      console.warn('[WIKI-DB] Embedding storage failed:', {
        sectionId: savedSection.id,
        error: embeddingResult.error,
      });
    }

    console.log('[WIKI-DB] Save section:', {
      sectionId: savedSection.id,
      sourcesCount: savedSection.sourceIds.length,
      embedding: embeddingResult.success,
    });

    revalidatePath('/research-notebook');
    return { success: true, sectionId: savedSection.id };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save wiki section',
    };
  }
}

export async function deleteWikiSection(
  notebookId: string,
  sectionId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const notebook = await notebookService.getNotebook(notebookId);
    if (!notebook) {
      return { success: false, error: 'Notebook not found' };
    }

    await notebookService.deleteWikiSection(notebookId, sectionId);
    await deleteWikiEmbedding(sectionId);
    revalidatePath('/research-notebook');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete wiki section',
    };
  }
}

export async function getWikiSectionWithContext(
  sectionId: string,
): Promise<(WikiSection & { embedding: number[] | null; associatedFindings: FindingCard[] }) | null> {
  const notebooks = await notebookService.listNotebooks();

  for (const notebook of notebooks) {
    const section = (notebook.wikiSections ?? []).find((entry) => entry.id === sectionId);
    if (!section) {
      continue;
    }

    const embedding = await fetchWikiEmbedding(sectionId);
    const associatedFindings = notebook.findings.filter((finding) => section.sourceIds.includes(finding.id));

    return {
      ...section,
      embedding,
      associatedFindings,
    };
  }

  return null;
}
