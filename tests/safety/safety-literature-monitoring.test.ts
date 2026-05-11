import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  SafetyAuditEvent,
  SafetyCandidateSignal,
  SafetyDetectionRule,
  SafetyExportArtifact,
  SafetyImport,
  SafetyLiteratureLink,
  SafetyMonitoredEvent,
  SafetyMonitoredProduct,
  SafetyRepository,
  SafetySignalTransition,
  SafetySourceVersion,
} from '@helix/core-domain'

vi.mock('@/lib/api/route-security', () => ({
  requireAuthenticated: vi.fn(),
  requireRole: vi.fn(),
}))

import { requireAuthenticated, requireRole } from '@/lib/api/route-security'
import { SafetyLiteratureService, type SafetyLiteratureMonitorClient } from '@/lib/services/safety/literature-service'
import { GET as getSignalLiteratureRoute, POST as postSignalLiteratureRoute } from '@/app/api/safety/signals/[signalId]/literature/route'
import { safetyLiteratureService } from '@/lib/services/safety/literature-service'

class InMemorySafetyRepository implements SafetyRepository {
  imports: SafetyImport[] = []
  sourceVersions: SafetySourceVersion[] = []
  products: SafetyMonitoredProduct[] = []
  events: SafetyMonitoredEvent[] = []
  rules: SafetyDetectionRule[] = []
  signals: SafetyCandidateSignal[] = []
  transitions: SafetySignalTransition[] = []
  links: SafetyLiteratureLink[] = []
  auditEvents: SafetyAuditEvent[] = []
  exportArtifacts: SafetyExportArtifact[] = []

  async createImport(importData: Omit<SafetyImport, 'id' | 'importedAt'>) { const value = { id: `imp-${this.imports.length + 1}`, importedAt: new Date(), ...importData }; this.imports.push(value); return value }
  async getImport(importId: string) { return this.imports.find((entry) => entry.id === importId) ?? null }
  async listImports() { return this.imports }
  async createSourceVersion(data: Omit<SafetySourceVersion, 'id'>) { const value = { id: `sv-${this.sourceVersions.length + 1}`, ...data }; this.sourceVersions.push(value); return value }
  async getSourceVersion(versionId: string) { return this.sourceVersions.find((entry) => entry.id === versionId) ?? null }
  async getSourceVersionsByImport(importId: string) { return this.sourceVersions.filter((entry) => entry.importId === importId) }
  async createMonitoredProduct(data: Omit<SafetyMonitoredProduct, 'id' | 'createdAt' | 'updatedAt'>) { const now = new Date(); const value = { id: `prod-${this.products.length + 1}`, createdAt: now, updatedAt: now, ...data }; this.products.push(value); return value }
  async listMonitoredProducts() { return this.products }
  async createMonitoredEvent(data: Omit<SafetyMonitoredEvent, 'id' | 'createdAt' | 'updatedAt'>) { const now = new Date(); const value = { id: `evt-${this.events.length + 1}`, createdAt: now, updatedAt: now, ...data }; this.events.push(value); return value }
  async listMonitoredEvents() { return this.events }
  async createDetectionRule(data: Omit<SafetyDetectionRule, 'id' | 'createdAt' | 'updatedAt'>) { const now = new Date(); const value = { id: `rule-${this.rules.length + 1}`, createdAt: now, updatedAt: now, ...data }; this.rules.push(value); return value }
  async listDetectionRules(productId?: string) { return productId ? this.rules.filter((entry) => entry.productId === productId) : this.rules }
  async createCandidateSignal(data: Omit<SafetyCandidateSignal, 'id' | 'createdAt' | 'updatedAt'>) { const now = new Date(); const value = { id: `sig-${this.signals.length + 1}`, createdAt: now, updatedAt: now, ...data }; this.signals.push(value); return value }
  async getCandidateSignal(signalId: string) { return this.signals.find((entry) => entry.id === signalId) ?? null }
  async listCandidateSignals(filters?: { state?: SafetyCandidateSignal['state']; productId?: string; sourceVersionId?: string }) {
    return this.signals.filter((entry) => (!filters?.state || entry.state === filters.state) && (!filters?.productId || entry.productId === filters.productId) && (!filters?.sourceVersionId || entry.sourceVersionId === filters.sourceVersionId))
  }
  async updateCandidateSignal(signalId: string, updates: Partial<SafetyCandidateSignal>) { const current = this.signals.find((entry) => entry.id === signalId); if (!current) throw new Error('Signal not found'); Object.assign(current, updates, { updatedAt: new Date() }); return current }
  async recordTransition(data: Omit<SafetySignalTransition, 'id' | 'createdAt'>) { const value = { id: `txn-${this.transitions.length + 1}`, createdAt: new Date(), ...data }; this.transitions.push(value); return value }
  async getTransitionsForSignal(signalId: string) { return this.transitions.filter((entry) => entry.signalId === signalId) }
  async createLiteratureLink(data: Omit<SafetyLiteratureLink, 'id' | 'createdAt'>) { const value = { id: `lit-${this.links.length + 1}`, createdAt: new Date(), ...data }; this.links.push(value); return value }
  async listLinksForSignal(signalId: string) { return this.links.filter((entry) => entry.signalId === signalId) }
  async updateLiteratureLink(linkId: string, updates: Partial<SafetyLiteratureLink>) { const current = this.links.find((entry) => entry.id === linkId); if (!current) throw new Error('Link not found'); Object.assign(current, updates); return current }
  async recordAuditEvent(data: Omit<SafetyAuditEvent, 'id'>) { const value = { id: `audit-${this.auditEvents.length + 1}`, ...data }; this.auditEvents.push(value); return value }
  async getAuditEventsForSignal(signalId: string) { return this.auditEvents.filter((entry) => entry.signalId === signalId) }
  async createExportArtifact(data: Omit<SafetyExportArtifact, 'id'>) { const value = { id: `exp-${this.exportArtifacts.length + 1}`, ...data }; this.exportArtifacts.push(value); return value }
  async getExportArtifact(artifactId: string) { return this.exportArtifacts.find((entry) => entry.id === artifactId) ?? null }
  async listExportArtifacts(signalId?: string) { return signalId ? this.exportArtifacts.filter((entry) => entry.signalIds.includes(signalId)) : this.exportArtifacts }
}

describe('SafetyLiteratureService', () => {
  let repo: InMemorySafetyRepository
  let monitorClient: SafetyLiteratureMonitorClient

  beforeEach(() => {
    repo = new InMemorySafetyRepository()
    monitorClient = {
      search: vi.fn().mockResolvedValue([
        {
          pubmedId: '40123456',
          pmcId: 'PMC1234567',
          title: 'Helixonib pulmonary toxicity case review',
          authors: 'Rivera, Chen',
          publicationDate: new Date('2026-04-12T00:00:00.000Z'),
          relevanceScore: 0.94,
        },
        {
          pubmedId: '40123457',
          title: 'Interstitial lung disease and targeted oncology therapies',
          authors: 'Patel, Singh',
          publicationDate: new Date('2026-04-18T00:00:00.000Z'),
          relevanceScore: 0.88,
        },
      ]),
    }
  })

  it('monitors PubMed/PMC literature for a selected signal and persists structured pending links', async () => {
    repo.products.push({ id: 'prod-1', name: 'Helixonib', activeIngredient: 'helixonib', status: 'active', createdAt: new Date(), updatedAt: new Date() })
    repo.events.push({ id: 'evt-1', meddraPreferredTerm: 'Interstitial Lung Disease', status: 'active', createdAt: new Date(), updatedAt: new Date() })
    repo.signals.push({ id: 'sig-1', sourceVersionId: 'sv-1', productId: 'prod-1', eventId: 'evt-1', state: 'in_review', confidence: 0.82, faeers_count: 12, literature_count: 0, assignedToUser: 'pv-reviewer-1', createdAt: new Date(), updatedAt: new Date() })

    const service = new SafetyLiteratureService(repo, monitorClient)
    const result = await service.monitorSignalLiterature('sig-1')

    expect(monitorClient.search).toHaveBeenCalledWith('Helixonib Interstitial Lung Disease')
    expect(result.createdCount).toBe(2)
    expect(result.updatedCount).toBe(0)
    expect(result.links).toHaveLength(2)
    expect(result.links[0].status).toBe('pending')
    expect(result.links[0].pmcId).toBe('PMC1234567')
  })

  it('updates existing PMID/PMCID links instead of creating duplicates on rerun', async () => {
    repo.products.push({ id: 'prod-1', name: 'Helixonib', activeIngredient: 'helixonib', status: 'active', createdAt: new Date(), updatedAt: new Date() })
    repo.events.push({ id: 'evt-1', meddraPreferredTerm: 'Interstitial Lung Disease', status: 'active', createdAt: new Date(), updatedAt: new Date() })
    repo.signals.push({ id: 'sig-1', sourceVersionId: 'sv-1', productId: 'prod-1', eventId: 'evt-1', state: 'candidate', confidence: 0.82, faeers_count: 12, literature_count: 0, assignedToUser: null, createdAt: new Date(), updatedAt: new Date() })
    repo.links.push({ id: 'lit-1', signalId: 'sig-1', pubmedId: '40123456', pmcId: 'PMC1234567', title: 'Old title', authors: 'Old', publicationDate: new Date('2026-01-01T00:00:00.000Z'), relevanceScore: 0.4, status: 'accepted', reviewedBy: 'pv-reviewer-1', reviewedAt: new Date('2026-05-01T00:00:00.000Z'), createdAt: new Date('2026-05-01T00:00:00.000Z') })

    const service = new SafetyLiteratureService(repo, monitorClient)
    const result = await service.monitorSignalLiterature('sig-1')

    expect(result.createdCount).toBe(1)
    expect(result.updatedCount).toBe(1)
    expect(repo.links).toHaveLength(2)
    expect(repo.links[0].title).toBe('Helixonib pulmonary toxicity case review')
    expect(repo.links[0].status).toBe('accepted')
  })
})

describe('Safety literature route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns persisted signal literature for reviewers', async () => {
    vi.mocked(requireAuthenticated).mockResolvedValueOnce({ user: { id: 'reader-1', email: 'pv@example.com', role: 'pv_read_only' } } as any)
    vi.spyOn(safetyLiteratureService, 'listSignalLiterature').mockResolvedValueOnce([
      {
        id: 'lit-1',
        signalId: 'sig-1',
        pubmedId: '40123456',
        pmcId: 'PMC1234567',
        title: 'Helixonib pulmonary toxicity case review',
        authors: 'Rivera, Chen',
        publicationDate: new Date('2026-04-12T00:00:00.000Z'),
        relevanceScore: 0.94,
        status: 'pending',
        createdAt: new Date('2026-05-06T12:00:00.000Z'),
      },
    ])

    const response = await getSignalLiteratureRoute(
      new Request('http://localhost/api/safety/signals/sig-1/literature'),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    )

    const payload = await response.json()
    expect(response.status).toBe(200)
    expect(payload.links).toHaveLength(1)
    expect(payload.links[0].pubmedId).toBe('40123456')
  })

  it('refreshes monitored literature for a selected signal', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any)
    vi.spyOn(safetyLiteratureService, 'monitorSignalLiterature').mockResolvedValueOnce({
      signalId: 'sig-1',
      query: 'Helixonib Interstitial Lung Disease',
      createdCount: 2,
      updatedCount: 0,
      links: [
        {
          id: 'lit-1',
          signalId: 'sig-1',
          pubmedId: '40123456',
          pmcId: 'PMC1234567',
          title: 'Helixonib pulmonary toxicity case review',
          authors: 'Rivera, Chen',
          publicationDate: new Date('2026-04-12T00:00:00.000Z'),
          relevanceScore: 0.94,
          status: 'pending',
          createdAt: new Date('2026-05-06T12:00:00.000Z'),
        },
      ],
    })

    const response = await postSignalLiteratureRoute(
      new Request('http://localhost/api/safety/signals/sig-1/literature', { method: 'POST' }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    )

    const payload = await response.json()
    expect(response.status).toBe(200)
    expect(payload.summary.createdCount).toBe(2)
    expect(payload.summary.query).toContain('Helixonib')
  })
})