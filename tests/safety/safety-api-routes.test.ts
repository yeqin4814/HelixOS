import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  SafetyAuditEvent,
  SafetyCandidateSignal,
  SafetyDetectionRule,
  SafetyImport,
  SafetyMonitoredEvent,
  SafetyMonitoredProduct,
  SafetyRepository,
  SafetySignalTransition,
  SafetySourceVersion,
} from '@helix/core-domain';

vi.mock('@/lib/api/route-security', () => ({
  requireAuthenticated: vi.fn(),
  requireRole: vi.fn(),
  validateJson: vi.fn((schema: { safeParse: (payload: unknown) => { success: boolean; data?: unknown } }, payload: unknown) => {
    const parsed = schema.safeParse(payload);
    return parsed.success
      ? { data: parsed.data }
      : { response: new Response(JSON.stringify({ error: 'Invalid request payload' }), { status: 400 }) };
  }),
}));

import { requireAuthenticated, requireRole } from '@/lib/api/route-security';
import { SafetyImportService } from '@/lib/services/safety/import-service';
import { SafetyConfigService } from '@/lib/services/safety/config-service';
import { SafetyAuditService } from '@/lib/services/safety/audit-service';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { GET as getSignalsRoute } from '@/app/api/safety/signals/route';
import { PATCH as patchSignalRoute } from '@/app/api/safety/signals/[signalId]/route';
import { POST as postTransitionRoute } from '@/app/api/safety/signals/[signalId]/transition/route';
import { GET as getAuditRoute } from '@/app/api/safety/audit/route';
import { GET as getFaersQueryRoute } from '@/app/api/safety/faers-query/route';
import { GET as getPubmedScanRoute } from '@/app/api/safety/pubmed-scan/route';
import { safetyImportService } from '@/lib/services/safety/import-service';
import { safetyAuditService } from '@/lib/services/safety/audit-service';
import * as faersSignalService from '@/lib/services/safety/faers-signal-service';

class InMemorySafetyRepository implements SafetyRepository {
  imports: SafetyImport[] = [];
  sourceVersions: SafetySourceVersion[] = [];
  products: SafetyMonitoredProduct[] = [];
  events: SafetyMonitoredEvent[] = [];
  rules: Array<SafetyDetectionRule & { cadence?: string }> = [];
  signals: SafetyCandidateSignal[] = [];
  transitions: SafetySignalTransition[] = [];
  auditEvents: SafetyAuditEvent[] = [];

  async createImport(importData: Omit<SafetyImport, 'id' | 'importedAt'>): Promise<SafetyImport> {
    const value = { id: `imp-${this.imports.length + 1}`, importedAt: new Date(), ...importData };
    this.imports.push(value);
    return value;
  }
  async getImport(importId: string) { return this.imports.find((entry) => entry.id === importId) ?? null; }
  async listImports() { return this.imports; }
  async createSourceVersion(data: Omit<SafetySourceVersion, 'id'>) {
    const value = { id: `sv-${this.sourceVersions.length + 1}`, ...data };
    this.sourceVersions.push(value);
    return value;
  }
  async getSourceVersion(versionId: string) { return this.sourceVersions.find((entry) => entry.id === versionId) ?? null; }
  async getSourceVersionsByImport(importId: string) { return this.sourceVersions.filter((entry) => entry.importId === importId); }
  async createMonitoredProduct(data: Omit<SafetyMonitoredProduct, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date();
    const value = { id: `prod-${this.products.length + 1}`, createdAt: now, updatedAt: now, ...data };
    this.products.push(value);
    return value;
  }
  async listMonitoredProducts() { return this.products; }
  async createMonitoredEvent(data: Omit<SafetyMonitoredEvent, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date();
    const value = { id: `evt-${this.events.length + 1}`, createdAt: now, updatedAt: now, ...data };
    this.events.push(value);
    return value;
  }
  async listMonitoredEvents() { return this.events; }
  async createDetectionRule(data: Omit<SafetyDetectionRule, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date();
    const value = { id: `rule-${this.rules.length + 1}`, createdAt: now, updatedAt: now, ...data } as SafetyDetectionRule & { cadence?: string };
    this.rules.push(value);
    return value;
  }
  async listDetectionRules(productId?: string) { return productId ? this.rules.filter((entry) => entry.productId === productId) : this.rules; }
  async createCandidateSignal(data: Omit<SafetyCandidateSignal, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date();
    const value = { id: `sig-${this.signals.length + 1}`, createdAt: now, updatedAt: now, ...data };
    this.signals.push(value);
    return value;
  }
  async getCandidateSignal(signalId: string) { return this.signals.find((entry) => entry.id === signalId) ?? null; }
  async listCandidateSignals(filters?: { state?: 'candidate' | 'in_review' | 'monitor' | 'confirmed' | 'closed'; productId?: string; sourceVersionId?: string }) {
    return this.signals.filter((entry) => (!filters?.state || entry.state === filters.state) && (!filters?.productId || entry.productId === filters.productId) && (!filters?.sourceVersionId || entry.sourceVersionId === filters.sourceVersionId));
  }
  async updateCandidateSignal(signalId: string, updates: Partial<SafetyCandidateSignal>) {
    const current = this.signals.find((entry) => entry.id === signalId);
    if (!current) throw new Error('Signal not found');
    Object.assign(current, updates, { updatedAt: new Date() });
    return current;
  }
  async recordTransition(data: Omit<SafetySignalTransition, 'id' | 'createdAt'>) {
    const value = { id: `txn-${this.transitions.length + 1}`, createdAt: new Date(), ...data };
    this.transitions.push(value);
    return value;
  }
  async getTransitionsForSignal(signalId: string) { return this.transitions.filter((entry) => entry.signalId === signalId); }
  async createLiteratureLink(): Promise<any> { throw new Error('not implemented'); }
  async listLinksForSignal(): Promise<any[]> { return []; }
  async updateLiteratureLink(): Promise<any> { throw new Error('not implemented'); }
  async recordAuditEvent(data: Omit<SafetyAuditEvent, 'id'>) {
    const value = { id: `audit-${this.auditEvents.length + 1}`, ...data };
    this.auditEvents.push(value);
    return value;
  }
  async getAuditEventsForSignal(signalId: string) { return this.auditEvents.filter((entry) => entry.signalId === signalId); }
  async createExportArtifact(): Promise<any> { throw new Error('not implemented'); }
  async getExportArtifact(): Promise<any> { return null; }
  async listExportArtifacts(): Promise<any[]> { return []; }
}

describe('Safety Wave 2 services', () => {
  let repo: InMemorySafetyRepository;

  beforeEach(() => {
    repo = new InMemorySafetyRepository();
  });

  it('import-service returns versioned import manifests and readable failure states', async () => {
    const service = new SafetyImportService(repo);
    await service.createImportManifest({
      sourceType: 'FAERS',
      sourceVersion: '2026-Q2',
      importedByUser: 'operator-1',
      totalRecords: 120,
      successfulRecords: 90,
      failedRecords: 30,
      errorSummary: '30 rows failed schema validation',
      completedAt: new Date('2026-05-05T10:00:00.000Z'),
    });
    const manifests = await service.listImportManifests();
    expect(manifests).toHaveLength(1);
    expect(manifests[0].sourceVersion).toBe('2026-Q2');
    expect(manifests[0].status).toBe('failed');
    expect(manifests[0].statusLabel).toContain('schema validation');
  });

  it('config-service persists monitored products, events, thresholds, and cadence definitions', async () => {
    const service = new SafetyConfigService(repo as any);
    const product = await service.createMonitoredProduct({ name: 'Lenalidomide', activeIngredient: 'lenalidomide', indication: 'Multiple myeloma', status: 'active' });
    const event = await service.createMonitoredEvent({ meddraCode: '10000001', meddraPreferredTerm: 'Neutropenia', status: 'active' });
    await service.createDetectionRule({ productId: product.id, eventId: event.id, minimumFaeersCount: 5, minimumLiteratureCount: 2, confidenceThreshold: 0.7, active: true, cadence: 'weekly' });
    const overview = await service.getConfigOverview();
    expect(overview.products).toHaveLength(1);
    expect(overview.events).toHaveLength(1);
    expect(overview.rules[0].cadence).toBe('weekly');
  });

  it('audit-service emits typed Safety events for import and transition actions', async () => {
    const service = new SafetyAuditService(repo);
    const importEvent = await service.recordImportAction({ actor: 'operator-1', actorRole: 'pv_admin', importId: 'imp-1', sourceVersionId: 'sv-1', sourceType: 'FAERS', sourceVersion: '2026-Q2' });
    const transitionEvent = await service.recordTransitionAction({ actor: 'reviewer-1', actorRole: 'pv_reviewer', signalId: 'sig-1', fromState: 'candidate', toState: 'in_review', rationale: 'Escalated after cluster review' });
    expect(importEvent.eventType).toBe('config_change');
    expect((importEvent.change as Record<string, unknown>).sourceVersionId).toBe('sv-1');
    expect(transitionEvent.eventType).toBe('signal_transition');
    expect((transitionEvent.change as Record<string, unknown>).toState).toBe('in_review');
  });
});

describe('Safety Wave 2 routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('transition route requires actor and rationale for protected state changes', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any);
    const response = await postTransitionRoute(
      new Request('http://localhost/api/safety/signals/sig-1/transition', { method: 'POST', body: JSON.stringify({ toState: 'in_review' }), headers: { 'content-type': 'application/json' } }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    );
    expect(response.status).toBe(400);
  });

  it('signal detail route supports reviewer assignment and reassignment', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any);
    vi.spyOn(safetyImportService, 'getSignalDetail').mockResolvedValueOnce({
      signal: {
        id: 'sig-1',
        sourceVersionId: 'sv-1',
        productId: 'prod-1',
        eventId: 'evt-1',
        state: 'candidate',
        confidence: 0.82,
        faeers_count: 12,
        literature_count: 3,
        assignedToUser: null,
        createdAt: new Date('2026-05-05T12:00:00.000Z'),
        updatedAt: new Date('2026-05-06T12:00:00.000Z'),
      },
      transitions: [],
    });
    vi.spyOn(safetyImportService as any, 'assignSignal').mockResolvedValueOnce({
      id: 'sig-1',
      sourceVersionId: 'sv-1',
      productId: 'prod-1',
      eventId: 'evt-1',
      state: 'candidate',
      confidence: 0.82,
      faeers_count: 12,
      literature_count: 3,
      assignedToUser: 'reviewer-2',
      createdAt: new Date('2026-05-05T12:00:00.000Z'),
      updatedAt: new Date('2026-05-06T12:00:00.000Z'),
    });
    vi.spyOn(safetyAuditService as any, 'recordAssignmentAction').mockResolvedValueOnce({
      id: 'audit-assign-1',
      eventType: 'signal_assignment',
      signalId: 'sig-1',
      actor: 'reviewer-1',
      actorRole: 'pv_reviewer',
      change: { assignedToUser: 'reviewer-2' },
      timestamp: new Date('2026-05-06T12:00:00.000Z'),
    });

    const response = await patchSignalRoute(
      new Request('http://localhost/api/safety/signals/sig-1', {
        method: 'PATCH',
        body: JSON.stringify({ assignedToUser: 'reviewer-2', rationale: 'Take ownership' }),
        headers: { 'content-type': 'application/json' },
      }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    );

    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.signal.assignedToUser).toBe('reviewer-2');
    expect(payload.auditEvent.eventType).toBe('signal_assignment');
  });

  it('signal detail route persists accepted agent assessments in signal notes', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any);
    vi.spyOn(safetyImportService, 'getSignalDetail').mockResolvedValueOnce({
      signal: {
        id: 'sig-1',
        sourceVersionId: 'sv-1',
        productId: 'prod-1',
        eventId: 'evt-1',
        state: 'candidate',
        confidence: 0.82,
        faeers_count: 12,
        literature_count: 3,
        notes: 'Imported detection summary',
        assignedToUser: 'reviewer-1',
        createdAt: new Date('2026-05-05T12:00:00.000Z'),
        updatedAt: new Date('2026-05-06T12:00:00.000Z'),
      },
      transitions: [],
    });
    vi.spyOn(safetyImportService as any, 'acceptAssessment').mockResolvedValueOnce({
      id: 'sig-1',
      sourceVersionId: 'sv-1',
      productId: 'prod-1',
      eventId: 'evt-1',
      state: 'candidate',
      confidence: 0.82,
      faeers_count: 12,
      literature_count: 3,
      notes: JSON.stringify({
        schema: 'helix-safety-signal-notes/v1',
        summary: 'Imported detection summary',
        acceptedAssessment: {
          text: 'Accepted assessment narrative',
          citations: [{ id: 'c1', sourceType: 'import_batch', label: 'FAERS-2026-Q2-v3' }],
        },
      }),
      assignedToUser: 'reviewer-1',
      createdAt: new Date('2026-05-05T12:00:00.000Z'),
      updatedAt: new Date('2026-05-06T12:00:00.000Z'),
    });
    vi.spyOn(safetyAuditService as any, 'recordAssessmentAcceptanceAction').mockResolvedValueOnce({
      id: 'audit-assessment-1',
      eventType: 'config_change',
      signalId: 'sig-1',
      actor: 'reviewer-1',
      actorRole: 'pv_reviewer',
      change: { changeType: 'assessment_acceptance' },
      timestamp: new Date('2026-05-06T12:00:00.000Z'),
    });

    const response = await patchSignalRoute(
      new Request('http://localhost/api/safety/signals/sig-1', {
        method: 'PATCH',
        body: JSON.stringify({
          acceptedAssessment: {
            text: 'Accepted assessment narrative',
            citations: [{ id: 'c1', sourceType: 'import_batch', label: 'FAERS-2026-Q2-v3' }],
          },
        }),
        headers: { 'content-type': 'application/json' },
      }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    );

    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.signal.notes).toContain('Accepted assessment narrative');
    expect(payload.auditEvent.eventType).toBe('config_change');
  });

  it('signal detail route rejects mixed mutation payloads', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any);

    const response = await patchSignalRoute(
      new Request('http://localhost/api/safety/signals/sig-1', {
        method: 'PATCH',
        body: JSON.stringify({
          assignedToUser: 'reviewer-2',
          acceptedAssessment: {
            text: 'Accepted assessment narrative',
            citations: [{ id: 'c1', sourceType: 'import_batch', label: 'FAERS-2026-Q2-v3' }],
          },
        }),
        headers: { 'content-type': 'application/json' },
      }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    );

    const payload = await response.json();
    expect(response.status).toBe(400);
    expect(payload.error).toBe('Invalid request payload');
  });

  it('signal detail route persists branch artifacts in signal notes', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any);
    vi.spyOn(safetyImportService, 'getSignalDetail').mockResolvedValueOnce({
      signal: {
        id: 'sig-1',
        sourceVersionId: 'sv-1',
        productId: 'prod-1',
        eventId: 'evt-1',
        state: 'candidate',
        confidence: 0.82,
        faeers_count: 12,
        literature_count: 3,
        notes: 'Imported detection summary',
        assignedToUser: 'reviewer-1',
        createdAt: new Date('2026-05-05T12:00:00.000Z'),
        updatedAt: new Date('2026-05-06T12:00:00.000Z'),
      },
      transitions: [],
    });
    vi.spyOn(safetyImportService as any, 'saveBranchArtifact').mockResolvedValueOnce({
      id: 'sig-1',
      sourceVersionId: 'sv-1',
      productId: 'prod-1',
      eventId: 'evt-1',
      state: 'candidate',
      confidence: 0.82,
      faeers_count: 12,
      literature_count: 3,
      notes: JSON.stringify({
        schema: 'helix-safety-signal-notes/v1',
        summary: 'Imported detection summary',
        branchArtifacts: [
          {
            id: 'sig-1-compare-related-signals',
            label: 'Compare related signals',
            title: 'Adjacent signal comparison',
            summary: 'Structured comparison artifact',
            provenance: 'FAERS-2026-Q2-v3 · report branch',
            reviewerDecision: 'accepted',
            rows: [{ label: 'Current signal', value: 'Cortegra / ILD' }],
            generatedAt: '2026-05-11',
          },
        ],
      }),
      assignedToUser: 'reviewer-1',
      createdAt: new Date('2026-05-05T12:00:00.000Z'),
      updatedAt: new Date('2026-05-06T12:00:00.000Z'),
    });
    vi.spyOn(safetyAuditService as any, 'recordBranchArtifactAction').mockResolvedValueOnce({
      id: 'audit-branch-1',
      eventType: 'config_change',
      signalId: 'sig-1',
      actor: 'reviewer-1',
      actorRole: 'pv_reviewer',
      change: { changeType: 'branch_artifact_saved' },
      timestamp: new Date('2026-05-06T12:00:00.000Z'),
    });

    const response = await patchSignalRoute(
      new Request('http://localhost/api/safety/signals/sig-1', {
        method: 'PATCH',
        body: JSON.stringify({
          branchArtifact: {
            id: 'sig-1-compare-related-signals',
            label: 'Compare related signals',
            title: 'Adjacent signal comparison',
            summary: 'Structured comparison artifact',
            provenance: 'FAERS-2026-Q2-v3 · report branch',
            reviewerDecision: 'accepted',
            rows: [{ label: 'Current signal', value: 'Cortegra / ILD' }],
            generatedAt: '2026-05-11',
          },
        }),
        headers: { 'content-type': 'application/json' },
      }),
      { params: Promise.resolve({ signalId: 'sig-1' }) } as any,
    );

    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.signal.notes).toContain('Adjacent signal comparison');
    expect(payload.signal.notes).toContain('accepted');
    expect(payload.auditEvent.eventType).toBe('config_change');
  });

  it('audit route returns dedicated Safety event history', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', email: 'pv@example.com', role: 'pv_reviewer' } } as any);
    vi.spyOn(safetyAuditService, 'listSignalEvents').mockResolvedValueOnce([{ id: 'audit-1', eventType: 'signal_transition', signalId: 'sig-1', actor: 'reviewer-1', actorRole: 'pv_reviewer', change: { fromState: 'candidate', toState: 'in_review' }, timestamp: new Date('2026-05-05T12:00:00.000Z') }]);
    const response = await getAuditRoute(new Request('http://localhost/api/safety/audit?signalId=sig-1'));
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.events).toHaveLength(1);
    expect(payload.logs).toBeUndefined();
  });

  it('signals route returns provenance-aware signal list', async () => {
    vi.mocked(requireAuthenticated).mockResolvedValueOnce({ user: { id: 'reader-1', email: 'pv@example.com', role: 'pv_read_only' } } as any);
    vi.spyOn(safetyImportService, 'listSignalsWithContext').mockResolvedValueOnce([{ id: 'sig-1', sourceVersionId: 'sv-1', sourceVersion: 'FAERS-2026-Q2-v3', sourcePeriod: '2026-04-01 to 2026-04-30', productId: 'prod-1', productName: 'Cortegra', eventId: 'evt-1', eventName: 'Hepatotoxicity', state: 'candidate', confidence: 0.82, faeers_count: 12, literature_count: 3, createdAt: new Date('2026-05-05T12:00:00.000Z'), updatedAt: new Date('2026-05-05T12:00:00.000Z') }]);
    const response = await getSignalsRoute(new Request('http://localhost/api/safety/signals?state=candidate'));
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.signals[0].sourceVersionId).toBe('sv-1');
    expect(payload.signals[0].sourceVersion).toBe('FAERS-2026-Q2-v3');
    expect(payload.signals[0].productName).toBe('Cortegra');
  });

  it('faers-query route explains when no active monitored events are configured', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', email: 'pv@example.com', role: 'pv_admin' } } as any);
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        {
          id: 'prod-1',
          name: 'Spironolactone',
          activeIngredient: 'SPIRONOLACTONE',
          indication: '',
          status: 'active',
          createdAt: new Date('2026-05-10T12:00:00.000Z'),
          updatedAt: new Date('2026-05-10T12:00:00.000Z'),
        },
      ],
      events: [],
      rules: [],
    });

    const response = await getFaersQueryRoute(new Request('http://localhost/api/safety/faers-query?productId=prod-1'));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.rows).toEqual([]);
    expect(payload.matchedEventCount).toBe(0);
    expect(payload.warning).toMatch(/no active monitored events configured/i);
  });

  it('pubmed-scan route explains when no active monitored events are configured', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', email: 'pv@example.com', role: 'pv_admin' } } as any);
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        {
          id: 'prod-1',
          name: 'Spironolactone',
          activeIngredient: 'SPIRONOLACTONE',
          indication: '',
          status: 'active',
          createdAt: new Date('2026-05-10T12:00:00.000Z'),
          updatedAt: new Date('2026-05-10T12:00:00.000Z'),
        },
      ],
      events: [],
      rules: [],
    });

    const response = await getPubmedScanRoute(new Request('http://localhost/api/safety/pubmed-scan?productId=prod-1'));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.results).toEqual([]);
    expect(payload.matchedEventCount).toBe(0);
    expect(payload.warning).toMatch(/no active monitored events configured/i);
  });

  it('faers-query route bootstraps monitored events and rules when requested', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', email: 'pv@example.com', role: 'pv_admin' } } as any);
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        {
          id: 'prod-1',
          name: 'Spironolactone',
          activeIngredient: 'SPIRONOLACTONE',
          indication: '',
          status: 'active',
          createdAt: new Date('2026-05-10T12:00:00.000Z'),
          updatedAt: new Date('2026-05-10T12:00:00.000Z'),
        },
      ],
      events: [],
      rules: [],
    });
    vi.spyOn(faersSignalService, 'analyzeFaersSignals').mockResolvedValueOnce({
      drug: 'SPIRONOLACTONE',
      totalReports: 120,
      signals: [
        {
          reaction: 'Hyperkalaemia',
          count: 18,
          table: { a: 18, b: 1, c: 1, d: 1, n: 21 },
          prr: 2.5,
          prrChi2: 6,
          prrPValue: 0.01,
          ror: 2,
          rorLower95: 1.2,
          rorUpper95: 3.1,
          ic: 1,
          ic025: 0.5,
          ic975: 1.5,
          isSignal: true,
          isStrongSignal: true,
        },
      ],
    } as any);
    const createEventSpy = vi.spyOn(safetyConfigService, 'createMonitoredEvent').mockResolvedValueOnce({
      id: 'evt-1',
      meddraCode: undefined,
      meddraPreferredTerm: 'Hyperkalaemia',
      status: 'active',
      createdAt: new Date('2026-05-10T12:00:00.000Z'),
      updatedAt: new Date('2026-05-10T12:00:00.000Z'),
    });
    const createRuleSpy = vi.spyOn(safetyConfigService, 'createDetectionRule').mockResolvedValueOnce({
      id: 'rule-1',
      productId: 'prod-1',
      eventId: 'evt-1',
      minimumFaeersCount: 1,
      minimumLiteratureCount: 0,
      confidenceThreshold: 0.3,
      active: true,
      cadence: 'manual',
      createdAt: new Date('2026-05-10T12:00:00.000Z'),
      updatedAt: new Date('2026-05-10T12:00:00.000Z'),
    } as any);

    const response = await getFaersQueryRoute(new Request('http://localhost/api/safety/faers-query?productId=prod-1&bootstrap=true'));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.rows).toHaveLength(1);
    expect(payload.rows[0].eventId).toBe('evt-1');
    expect(payload.warning).toMatch(/bootstrapped 1 events/i);
    expect(createEventSpy).toHaveBeenCalledWith({ meddraPreferredTerm: 'Hyperkalaemia', status: 'active' });
    expect(createRuleSpy).toHaveBeenCalled();
  });
});
