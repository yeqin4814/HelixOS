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
  validateJson: vi.fn((schema: { safeParse: (payload: unknown) => { success: boolean; data?: unknown } }, payload: unknown) => {
    const parsed = schema.safeParse(payload)
    return parsed.success
      ? { data: parsed.data }
      : { response: new Response(JSON.stringify({ error: 'Invalid request payload' }), { status: 400 }) }
  }),
}))

import { requireRole } from '@/lib/api/route-security'
import { GET as getDiagnosticsRoute } from '@/app/api/safety/diagnostics/route'
import { POST as postConfigRoute } from '@/app/api/safety/config/route'
import { SafetyConfigService, safetyConfigService } from '@/lib/services/safety/config-service'
import { SafetyAuditService, safetyAuditService } from '@/lib/services/safety/audit-service'

type PersistedRule = SafetyDetectionRule & { cadence?: string }

class InMemorySafetyRepository implements SafetyRepository {
  imports: SafetyImport[] = []
  sourceVersions: SafetySourceVersion[] = []
  products: SafetyMonitoredProduct[] = []
  events: SafetyMonitoredEvent[] = []
  rules: PersistedRule[] = []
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
  async createDetectionRule(data: Omit<SafetyDetectionRule, 'id' | 'createdAt' | 'updatedAt'> & { cadence?: string }) { const now = new Date(); const value = { id: `rule-${this.rules.length + 1}`, createdAt: now, updatedAt: now, ...data }; this.rules.push(value); return value }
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

describe('SafetyConfigService', () => {
  let repo: InMemorySafetyRepository

  beforeEach(() => {
    repo = new InMemorySafetyRepository()
  })

  it('persists detection rule cadence across service instances', async () => {
    const firstService = new SafetyConfigService(repo as any)
    const product = await firstService.createMonitoredProduct({ name: 'Lenalidomide', activeIngredient: 'lenalidomide', indication: 'Multiple myeloma', status: 'active' })
    const event = await firstService.createMonitoredEvent({ meddraCode: '10000001', meddraPreferredTerm: 'Neutropenia', status: 'active' })
    await firstService.createDetectionRule({ productId: product.id, eventId: event.id, minimumFaeersCount: 5, minimumLiteratureCount: 2, confidenceThreshold: 0.7, active: true, cadence: 'weekly' })

    const secondService = new SafetyConfigService(repo as any)
    const overview = await secondService.getConfigOverview()

    expect(overview.rules).toHaveLength(1)
    expect(overview.rules[0].cadence).toBe('weekly')
  })

  it('returns operator-readable diagnostics for failed imports, extraction failures, and citation gaps', async () => {
    repo.imports.push({ id: 'imp-1', sourceType: 'FAERS', importedByUser: 'operator-1', importedAt: new Date('2026-05-05T10:00:00.000Z'), completedAt: new Date('2026-05-05T10:05:00.000Z'), totalRecords: 120, successfulRecords: 90, failedRecords: 30, errorSummary: '30 rows failed schema validation' })
    repo.signals.push(
      { id: 'sig-1', sourceVersionId: 'sv-1', productId: 'prod-1', eventId: 'evt-1', state: 'in_review', confidence: 0.75, faeers_count: 12, literature_count: 2, assignedToUser: 'pv-reviewer-1', createdAt: new Date(), updatedAt: new Date() },
      { id: 'sig-2', sourceVersionId: 'sv-1', productId: 'prod-1', eventId: 'evt-1', state: 'confirmed', confidence: 0.91, faeers_count: 17, literature_count: 3, assignedToUser: 'pv-reviewer-2', createdAt: new Date(), updatedAt: new Date() },
    )
    repo.links.push({ id: 'lit-1', signalId: 'sig-2', pubmedId: '40123456', title: 'Partial citation coverage', relevanceScore: 0.8, status: 'accepted', createdAt: new Date() })

    const service = new SafetyConfigService(repo as any)
    const diagnostics = await service.getOperationalDiagnostics()

    expect(diagnostics.failedImports).toHaveLength(1)
    expect(diagnostics.failedImports[0].reason).toContain('schema validation')
    expect(diagnostics.extractionFailures).toHaveLength(1)
    expect(diagnostics.extractionFailures[0].signalId).toBe('sig-1')
    expect(diagnostics.citationGaps).toHaveLength(1)
    expect(diagnostics.citationGaps[0].signalId).toBe('sig-2')
  })
})

describe('SafetyAuditService', () => {
  let repo: InMemorySafetyRepository

  beforeEach(() => {
    repo = new InMemorySafetyRepository()
  })

  it('records typed config change and reviewer edit audit events', async () => {
    const service = new SafetyAuditService(repo)
    const configEvent = await service.recordConfigChangeAction({ actor: 'admin-1', actorRole: 'pv_admin', changeType: 'detection_rule_updated', targetId: 'rule-1', detail: 'Cadence changed to weekly' })
    const reviewEvent = await service.recordLiteratureReviewAction({ actor: 'reviewer-1', actorRole: 'pv_reviewer', signalId: 'sig-1', literatureId: 'lit-1', decision: 'accepted', rationale: 'Relevant to current pulmonary toxicity review.' })

    expect(configEvent.eventType).toBe('config_change')
    expect((configEvent.change as Record<string, unknown>).targetId).toBe('rule-1')
    expect(reviewEvent.eventType).toBe('literature_review')
    expect((reviewEvent.change as Record<string, unknown>).decision).toBe('accepted')
  })
})

describe('Safety admin and diagnostics routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('records config-change audit coverage when an admin creates a detection rule', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', email: 'pv@example.com', role: 'pv_admin' } } as any)
    vi.spyOn(safetyConfigService, 'createDetectionRule').mockResolvedValueOnce({
      id: 'rule-1',
      productId: 'prod-1',
      eventId: 'evt-1',
      minimumFaeersCount: 5,
      minimumLiteratureCount: 2,
      confidenceThreshold: 0.7,
      active: true,
      cadence: 'weekly',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any)
    const auditSpy = vi.spyOn(safetyAuditService, 'recordConfigChangeAction').mockResolvedValueOnce({
      id: 'audit-1',
      eventType: 'config_change',
      actor: 'admin-1',
      actorRole: 'pv_admin',
      change: { targetId: 'rule-1' },
      timestamp: new Date(),
    } as any)

    const response = await postConfigRoute(
      new Request('http://localhost/api/safety/config', {
        method: 'POST',
        body: JSON.stringify({ kind: 'rule', productId: 'prod-1', eventId: 'evt-1', minimumFaeersCount: 5, minimumLiteratureCount: 2, confidenceThreshold: 0.7, active: true, cadence: 'weekly' }),
      }),
    )

    const payload = await response.json()
    expect(response.status).toBe(201)
    expect(payload.rule.cadence).toBe('weekly')
    expect(auditSpy).toHaveBeenCalledOnce()
  })

  it('returns operator-readable diagnostics for authorized Safety users', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any)
    vi.spyOn(safetyConfigService, 'getOperationalDiagnostics').mockResolvedValueOnce({
      failedImports: [{ importId: 'imp-1', reason: '30 rows failed schema validation' }],
      extractionFailures: [{ signalId: 'sig-1', reason: 'Expected linked literature records but none were found.' }],
      citationGaps: [{ signalId: 'sig-2', reason: 'Literature count exceeds persisted citation coverage.' }],
    })

    const response = await getDiagnosticsRoute(new Request('http://localhost/api/safety/diagnostics'))

    const payload = await response.json()
    expect(response.status).toBe(200)
    expect(payload.failedImports[0].importId).toBe('imp-1')
    expect(payload.citationGaps[0].signalId).toBe('sig-2')
  })
})