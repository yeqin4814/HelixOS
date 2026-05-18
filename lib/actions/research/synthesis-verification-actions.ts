'use server';

import { revalidatePath } from 'next/cache';

import { detectSemanticOverlap } from '@/lib/actions/research/embedding-similarity';
import {
  determineVerificationStatus,
  type VerificationStatus,
} from '@/lib/actions/research/verification-status';
import { notebookService } from '@/lib/services/research/notebook-service';
import { EmbeddingBroker } from '@/lib/vectors/embeddings';
import {
  fetchAllWikiEmbeddings,
  storeWikiEmbedding,
} from '@/lib/vectors/wiki-embeddings-store';
import { getModel, instrumentedGenerateText } from '@/packages/core/agents/src/voltagent-config';
import type { VerificationHistoryEntry, WikiSection } from '@helix/core-domain';

const OVERLAP_THRESHOLD = 0.8;
const PREVIEW_LENGTH = 200;

async function ensureNotebookEmbeddings(
  notebookId: string,
  sections: WikiSection[],
  excludeSectionId?: string,
): Promise<Array<{ id: string; embedding: number[] }>> {
  const cachedEmbeddings = await fetchAllWikiEmbeddings(notebookId, excludeSectionId);
  const cachedIds = new Set(cachedEmbeddings.map((entry) => entry.id));

  const missingSections = sections.filter(
    (section) => section.id !== excludeSectionId && !cachedIds.has(section.id) && section.content.trim().length > 0,
  );

  await Promise.all(
    missingSections.map(async (section) => {
      const result = await storeWikiEmbedding(section.id, section.content, 'WIKI_SECTION');
      if (!result.success) {
        console.warn('[SYNTHESIS-VERIFY] Failed to cache wiki embedding:', {
          sectionId: section.id,
          error: result.error,
        });
      }
    }),
  );

  return fetchAllWikiEmbeddings(notebookId, excludeSectionId);
}

function buildVerificationPrompt(
  section: WikiSection,
  existingSection: WikiSection,
  similarity: number,
): string {
  return `Section being verified:\n${section.title}\n${section.content.slice(0, PREVIEW_LENGTH)}\n\nSimilar existing section:\n${existingSection.title}\n${existingSection.content.slice(0, PREVIEW_LENGTH)}\n\nSimilarity score: ${(similarity * 100).toFixed(0)}%\n\nAre these duplicates or separate insights? Respond in 1-2 sentences.`;
}

export async function detectPreSynthesisOverlap(
  notebookId: string,
  newSectionPreview: string,
): Promise<{
  hasOverlap: boolean;
  existingSectionId?: string;
  similarity?: number;
  shouldAutoMerge: boolean;
}> {
  if (!notebookId?.trim()) {
    return { hasOverlap: false, shouldAutoMerge: false };
  }

  if (!newSectionPreview?.trim()) {
    throw new Error('Section preview cannot be empty');
  }

  try {
    const notebook = await notebookService.getNotebook(notebookId);
    if (!notebook) {
      return { hasOverlap: false, shouldAutoMerge: false };
    }

    const existingSections = notebook.wikiSections || [];
    if (existingSections.length === 0) {
      console.log('[SYNTHESIS-VERIFY] Pre-synthesis overlap check:', {
        hasOverlap: false,
        similarity: undefined,
      });
      return { hasOverlap: false, shouldAutoMerge: false };
    }

    const newEmbedding = await EmbeddingBroker.generate(newSectionPreview);
    const existingEmbeddings = await ensureNotebookEmbeddings(notebookId, existingSections);

    if (existingEmbeddings.length === 0) {
      return { hasOverlap: false, shouldAutoMerge: false };
    }

    const overlap = detectSemanticOverlap(newEmbedding, existingEmbeddings, OVERLAP_THRESHOLD);
    const similarity = overlap.bestMatch?.similarity;

    console.log('[SYNTHESIS-VERIFY] Pre-synthesis overlap check:', {
      hasOverlap: overlap.hasOverlap,
      similarity,
    });

    return {
      hasOverlap: overlap.hasOverlap,
      existingSectionId: overlap.bestMatch?.id,
      similarity,
      shouldAutoMerge: overlap.hasOverlap,
    };
  } catch (error) {
    console.warn('[SYNTHESIS-VERIFY] Pre-synthesis overlap unavailable:', error);
    return { hasOverlap: false, shouldAutoMerge: false };
  }
}

export async function runPostSynthesisVerification(
  notebookId: string,
  wikiSectionId: string,
): Promise<{
  success: boolean;
  error?: string;
  verificationStatus?: VerificationStatus;
  confidenceAdjustment?: number;
  verificationReasoning?: string;
}> {
  try {
    const notebook = await notebookService.getNotebook(notebookId);
    const wikiSections = notebook?.wikiSections ?? [];
    const section = wikiSections.find((entry) => entry.id === wikiSectionId);

    if (!notebook || !section) {
      return { success: false, error: 'Section not found' };
    }

    let sectionEmbedding: number[];
    try {
      sectionEmbedding = await EmbeddingBroker.generate(section.content);
    } catch (error) {
      console.warn('[SYNTHESIS-VERIFY] Failed to generate section embedding:', error);
      return { success: false, error: 'Embedding generation failed' };
    }

    const otherSections = wikiSections.filter((entry) => entry.id !== wikiSectionId);
    const existingEmbeddings = await ensureNotebookEmbeddings(notebookId, otherSections, wikiSectionId);

    if (existingEmbeddings.length === 0) {
      revalidatePath('/research-notebook');
      return {
        success: true,
        verificationStatus: 'PENDING',
        confidenceAdjustment: 0,
        verificationReasoning: 'No comparable sections available for verification.',
      };
    }

    const overlap = detectSemanticOverlap(sectionEmbedding, existingEmbeddings, OVERLAP_THRESHOLD);
    if (!overlap.hasOverlap || !overlap.bestMatch) {
      revalidatePath('/research-notebook');
      return {
        success: true,
        verificationStatus: 'PENDING',
        confidenceAdjustment: 0,
        verificationReasoning: 'No significant overlap detected with existing sections.',
      };
    }

    const existingSection = otherSections.find((entry) => entry.id === overlap.bestMatch?.id);
    if (!existingSection) {
      revalidatePath('/research-notebook');
      return {
        success: false,
        error: 'Similar section not found',
      };
    }

    const verification = determineVerificationStatus(overlap.bestMatch.similarity, OVERLAP_THRESHOLD);
    let verificationReasoning = verification.reasoning;

    try {
      const llmResult = await instrumentedGenerateText({
        model: getModel('default'),
        taskName: 'wiki-section-verification',
        sessionId: notebookId,
        messages: [
          {
            role: 'system',
            content:
              'You are verification agent. Evaluate if two research findings are duplicates or distinct insights.',
          },
          {
            role: 'user',
            content: buildVerificationPrompt(section, existingSection, overlap.bestMatch.similarity),
          },
        ],
        temperature: 0.1,
      });

      verificationReasoning = llmResult.text?.trim() || verification.reasoning;
    } catch (error) {
      verificationReasoning = `${verification.reasoning} LLM verification unavailable: ${error instanceof Error ? error.message : String(error)}`;
    }

    const verificationHistory: VerificationHistoryEntry[] = [
      ...(section.verificationHistory || []),
      {
        timestamp: new Date().toISOString(),
        decision: verification.status,
        reasoning: verificationReasoning,
      },
    ];

    await notebookService.updateWikiSection(notebookId, {
      id: section.id,
      verificationStatus: verification.status,
      verificationHistory,
    });

    console.log('[SYNTHESIS-VERIFY] Post-synthesis verification:', {
      sectionId: section.id,
      status: verification.status,
      similarity: overlap.bestMatch.similarity,
    });

    revalidatePath('/research-notebook');
    return {
      success: true,
      verificationStatus: verification.status,
      confidenceAdjustment: verification.confidenceAdjustment,
      verificationReasoning,
    };
  } catch (error) {
    revalidatePath('/research-notebook');
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown verification failure',
    };
  }
}
