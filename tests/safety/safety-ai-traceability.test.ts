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
  requireRole: vi.fn(),
}))

import { requireRole } from '@/lib/api/route-security'
import { POST as postSummaryDraftRoute } from '@/app/api/safety/signals/[signalId]/summary-draft/route'
import { SafetyAiSummaryService, safetyAiSummaryService } from '@/lib/services/safety/ai-summary-service'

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

function extractCitationNumbers(text: string) {
  return Array.from(text.matchAll(/\[(\d+)\]/g)).map((match) => Number(match[1]))
}

describe('SafetyAiSummaryService', () => {
  let repo: InMemorySafetyRepository

  beforeEach(() => {
    repo = new InMemorySafetyRepository()
    repo.products.push({ id: 'prod-1', name: 'Helixonib', activeIngredient: 'helixonib', status: 'active', createdAt: new Date(), updatedAt: new Date() })
    repo.events.push({ id: 'evt-1', meddraPreferredTerm: 'Interstitial Lung Disease', status: 'active', createdAt: new Date(), updatedAt: new Date() })
    repo.sourceVersions.push({ id: 'sv-1', importId: 'imp-1', sourceType: 'FAERS', sourceVersion: 'FAERS-2026-05', recordCount: 27, importedAt: new Date('2026-05-01T00:00:00.000Z'), completedAt: new Date('2026-05-01T12:00:00.000Z') })
    repo.signals.push({ id: 'sig-1', sourceVersionId: 'sv-1', productId: 'prod-1', eventId: 'evt-1', state: 'in_review', confidence: 0.91, faeers_count: 27, literature_count: 2, notes: 'Reviewer requests pulmonology consult before escalation.', assignedToUser: 'pv-reviewer-1', createdAt: new Date(), updatedAt: new Date() })
    repo.links.push(
      { id: 'lit-1', signalId: 'sig-1', pubmedId: '40123456', pmcId: 'PMC1234567', title: 'Helixonib pulmonary toxicity case review', authors: 'Rivera, Chen', publicationDate: new Date('2026-04-12T00:00:00.000Z'), relevanceScore: 0.94, status: 'accepted', createdAt: new Date('2026-05-05T00:00:00.000Z') },
      { id: 'lit-2', signalId: 'sig-1', pubmedId: '40123457', title: 'Interstitial lung disease and targeted oncology therapies', authors: 'Patel, Singh', publicationDate: new Date('2026-04-18T00:00:00.000Z'), relevanceScore: 0.88, status: 'pending', createdAt: new Date('2026-05-05T00:00:00.000Z') },
      { id: 'lit-3', signalId: 'sig-2', pubmedId: '99999999', title: 'Unrelated evidence', authors: 'Other', publicationDate: new Date('2026-04-20T00:00:00.000Z'), relevanceScore: 0.99, status: 'accepted', createdAt: new Date('2026-05-05T00:00:00.000Z') },
    )
  })

  it('generates a signal-scoped citation-backed draft from attached evidence only', async () => {
    const service = new SafetyAiSummaryService(repo)
    const result = await service.generateSummaryDraft('sig-1')

    expect(result.draft.text).toContain('Helixonib')
    expect(result.draft.text).not.toContain('Unrelated evidence')
    expect(result.draft.citations.map((citation) => citation.id)).toEqual(['source-version:sv-1', 'lit-1', 'lit-2'])
  })

  it('ensures every claim resolves to a structured citation and keeps reviewer rationale separate', async () => {
    const service = new SafetyAiSummaryService(repo)
    const result = await service.generateSummaryDraft('sig-1')

    const citationNumbers = extractCitationNumbers(result.draft.text)
    expect(citationNumbers.length).toBeGreaterThan(0)
    expect(Math.max(...citationNumbers)).toBe(result.draft.citations.length)
    expect(result.reviewerRationale).toBe('Reviewer requests pulmonology consult before escalation.')
    expect(result.draft.text).not.toContain(result.reviewerRationale)
  })
})

describe('Safety summary draft route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns a citation-backed AI draft payload for a selected signal', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any)
    vi.spyOn(safetyAiSummaryService, 'generateSummaryDraft').mockResolvedValueOnce({
      signalId: 'sig-1',
      reviewerRationale: 'Reviewer requests pulmonology consult before escalation.',
      draft: {
        text: 'A FAERS reporting signal remains under review for Helixonib and Interstitial Lung Disease [1]. Accepted literature includes Helixonib pulmonary toxicity case review [2].',
        citations: [
          { id: 'source-version:sv-1', sourceType: 'import_batch', label: 'FAERS-2026-05' },
          { id: 'lit-1', sourceType: 'literature', label: 'Helixonib pulmonary toxicity case review' },
        ],
      },
    })

    const response = await postSummaryDraftRoute(
      new Request('http://localhost/api/safety/signals/sig-1/summary-draft', { method: 'POST' }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    )

    const payload = await response.json()
    expect(response.status).toBe(200)
    expect(payload.draft.citations).toHaveLength(2)
    expect(payload.reviewerRationale).toContain('pulmonology')
  })
})