import { db, createSafetyRepository } from '@/packages/core/db/src'
import type { PVRole, SafetyLiteratureLink, SafetyRepository } from '@helix/core-domain'
import { fetchPubMedDetails, pubmedSearch } from '@/packages/core/agents/src/tools/pubmed'
import { SafetyAuditService } from '@/lib/services/safety/audit-service'

export interface SafetyLiteratureSearchHit {
  pubmedId?: string
  pmcId?: string
  title: string
  authors?: string
  publicationDate?: Date
  relevanceScore?: number
}

export interface SafetyLiteratureMonitorClient {
  search(query: string): Promise<SafetyLiteratureSearchHit[]>
}

export interface MonitorSignalLiteratureResult {
  signalId: string
  query: string
  createdCount: number
  updatedCount: number
  links: SafetyLiteratureLink[]
}

export interface ReviewSignalLiteratureInput {
  signalId: string
  literatureId: string
  status: 'accepted' | 'rejected'
  actor: string
  actorRole: PVRole
  rationale?: string
}

function normalizeDate(value?: string): Date | undefined {
  if (!value) return undefined
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

async function fetchPmcIdsForPmids(pmids: string[]): Promise<Record<string, string>> {
  if (pmids.length === 0) {
    return {}
  }

  try {
    const response = await fetch(
      `https://www.ncbi.nlm.nih.gov/pmc/utils/idconv/v1.0/?ids=${encodeURIComponent(pmids.join(','))}&format=json`,
    )
    if (!response.ok) {
      return {}
    }

    const payload = (await response.json()) as { records?: Array<{ pmid?: string; pmcid?: string }> }
    return (payload.records ?? []).reduce<Record<string, string>>((acc, record) => {
      if (record.pmid && record.pmcid) {
        acc[record.pmid] = record.pmcid
      }
      return acc
    }, {})
  } catch {
    return {}
  }
}

function createDefaultMonitorClient(): SafetyLiteratureMonitorClient {
  return {
    async search(query: string) {
      const searchResult = await (pubmedSearch as any).execute({ query, maxResults: 10 })
      const pmids = Array.isArray(searchResult?.pmids) ? searchResult.pmids : []
      if (pmids.length === 0) {
        return []
      }

      const [details, pmcByPmid] = await Promise.all([
        (fetchPubMedDetails as any).execute({ pmids }),
        fetchPmcIdsForPmids(pmids),
      ])

      return ((details?.papers ?? []) as Array<Record<string, unknown>>).map((paper) => {
        const pubmedId = String(paper.pmid ?? '') || undefined
        return {
          pubmedId,
          pmcId: pubmedId ? pmcByPmid[pubmedId] : undefined,
          title: String(paper.title ?? 'Untitled Literature Record'),
          authors: Array.isArray(paper.authors) ? paper.authors.join(', ') : undefined,
          publicationDate: normalizeDate(typeof paper.pubDate === 'string' ? paper.pubDate : undefined),
          relevanceScore: 0.85,
        }
      })
    },
  }
}

function matchesExistingLink(existingLink: SafetyLiteratureLink, hit: SafetyLiteratureSearchHit) {
  return Boolean(
    (existingLink.pubmedId && hit.pubmedId && existingLink.pubmedId === hit.pubmedId) ||
      (existingLink.pmcId && hit.pmcId && existingLink.pmcId === hit.pmcId),
  )
}

export class SafetyLiteratureService {
  private readonly auditService: SafetyAuditService

  constructor(
    private readonly repo: SafetyRepository = createSafetyRepository(db),
    private readonly monitorClient: SafetyLiteratureMonitorClient = createDefaultMonitorClient(),
    auditService?: SafetyAuditService,
  ) {
    this.auditService = auditService ?? new SafetyAuditService(repo)
  }

  async listSignalLiterature(signalId: string) {
    return this.repo.listLinksForSignal(signalId)
  }

  async monitorSignalLiterature(signalId: string): Promise<MonitorSignalLiteratureResult> {
    const signal = await this.repo.getCandidateSignal(signalId)
    if (!signal) {
      throw new Error(`Signal ${signalId} not found`)
    }

    const [products, events, existingLinks] = await Promise.all([
      this.repo.listMonitoredProducts(),
      this.repo.listMonitoredEvents(),
      this.repo.listLinksForSignal(signalId),
    ])

    const product = products.find((entry) => entry.id === signal.productId)
    const event = events.find((entry) => entry.id === signal.eventId)
    if (!product || !event) {
      throw new Error(`Signal ${signalId} is missing monitored product/event context`)
    }

    const query = `${product.name} ${event.meddraPreferredTerm}`
    const hits = await this.monitorClient.search(query)

    let createdCount = 0
    let updatedCount = 0

    for (const hit of hits) {
      const existingLink = existingLinks.find((entry) => matchesExistingLink(entry, hit))
      if (existingLink) {
        updatedCount += 1
        await this.repo.updateLiteratureLink(existingLink.id, {
          pubmedId: hit.pubmedId,
          pmcId: hit.pmcId,
          title: hit.title,
          authors: hit.authors,
          publicationDate: hit.publicationDate,
          relevanceScore: hit.relevanceScore,
        })
        continue
      }

      createdCount += 1
      await this.repo.createLiteratureLink({
        signalId,
        pmcId: hit.pmcId,
        pubmedId: hit.pubmedId,
        title: hit.title,
        authors: hit.authors,
        publicationDate: hit.publicationDate,
        relevanceScore: hit.relevanceScore,
        status: 'pending',
      })
    }

    return {
      signalId,
      query,
      createdCount,
      updatedCount,
      links: await this.repo.listLinksForSignal(signalId),
    }
  }

  async reviewSignalLiterature(input: ReviewSignalLiteratureInput) {
    const signal = await this.repo.getCandidateSignal(input.signalId)
    if (!signal) {
      throw new Error(`Signal ${input.signalId} not found`)
    }

    const links = await this.repo.listLinksForSignal(input.signalId)
    const literatureLink = links.find((entry) => entry.id === input.literatureId)
    if (!literatureLink) {
      throw new Error(`Literature link ${input.literatureId} not found`)
    }

    const updatedLink = await this.repo.updateLiteratureLink(input.literatureId, {
      status: input.status,
      reviewedBy: input.actor,
      reviewedAt: new Date(),
    })

    const auditEvent = await this.auditService.recordLiteratureReviewAction({
      actor: input.actor,
      actorRole: input.actorRole,
      signalId: input.signalId,
      literatureId: input.literatureId,
      decision: input.status,
      rationale: input.rationale,
    })

    return { link: updatedLink, auditEvent }
  }
}

export const safetyLiteratureService = new SafetyLiteratureService()