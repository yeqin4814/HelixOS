import { db, createSafetyRepository } from '@/packages/core/db/src'
import type { SafetyRepository } from '@helix/core-domain'
import type { AiCitation, SafetyAiSummaryDraft } from '@/components/features/safety/types'

export interface GenerateSummaryDraftResult {
  signalId: string
  reviewerRationale?: string
  draft: SafetyAiSummaryDraft
}

export class SafetyAiSummaryService {
  constructor(private readonly repo: SafetyRepository = createSafetyRepository(db)) {}

  async generateSummaryDraft(signalId: string): Promise<GenerateSummaryDraftResult> {
    const signal = await this.repo.getCandidateSignal(signalId)
    if (!signal) {
      throw new Error(`Signal ${signalId} not found`)
    }

    const [sourceVersion, products, events, literatureLinks] = await Promise.all([
      this.repo.getSourceVersion(signal.sourceVersionId),
      this.repo.listMonitoredProducts(),
      this.repo.listMonitoredEvents(),
      this.repo.listLinksForSignal(signalId),
    ])

    const product = products.find((entry) => entry.id === signal.productId)
    const event = events.find((entry) => entry.id === signal.eventId)
    if (!product || !event) {
      throw new Error(`Signal ${signalId} is missing monitored product/event context`)
    }

    const citations: AiCitation[] = []
    const sentences: string[] = []

    citations.push({
      id: `source-version:${signal.sourceVersionId}`,
      sourceType: 'import_batch',
      label: sourceVersion?.sourceVersion ?? signal.sourceVersionId,
    })
    sentences.push(
      `A FAERS reporting signal remains under review for ${product.name} and ${event.meddraPreferredTerm} [1].`,
    )

    const linkedLiterature = literatureLinks
      .filter((entry) => entry.signalId === signalId)
      .sort((left, right) => (right.relevanceScore ?? 0) - (left.relevanceScore ?? 0))
      .slice(0, 2)

    linkedLiterature.forEach((entry) => {
      citations.push({
        id: entry.id,
        sourceType: 'literature',
        label: entry.title,
      })

      const citationNumber = citations.length
      const statusFragment = entry.status === 'accepted'
        ? 'Accepted literature'
        : entry.status === 'rejected'
          ? 'Rejected literature'
          : 'Linked literature under review'

      sentences.push(`${statusFragment} includes ${entry.title} [${citationNumber}].`)
    })

    return {
      signalId,
      reviewerRationale: signal.notes,
      draft: {
        text: sentences.join(' '),
        citations,
      },
    }
  }
}

export const safetyAiSummaryService = new SafetyAiSummaryService()