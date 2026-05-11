import { describe, expect, it, vi } from 'vitest'

import type { SafetyRepository } from '@helix/core-domain'
import { SafetyImportService } from '@/lib/services/safety/import-service'

function createRepoMock(overrides: Partial<SafetyRepository> = {}): SafetyRepository {
  return {
    createImport: vi.fn(),
    getImport: vi.fn(),
    listImports: vi.fn(),
    createSourceVersion: vi.fn(),
    getSourceVersion: vi.fn(),
    getSourceVersionsByImport: vi.fn(),
    createMonitoredProduct: vi.fn(),
    listMonitoredProducts: vi.fn(),
    createMonitoredEvent: vi.fn(),
    listMonitoredEvents: vi.fn(),
    createDetectionRule: vi.fn(),
    listDetectionRules: vi.fn(),
    createCandidateSignal: vi.fn(),
    getCandidateSignal: vi.fn(),
    listCandidateSignals: vi.fn(),
    updateCandidateSignal: vi.fn(),
    recordTransition: vi.fn(),
    getTransitionsForSignal: vi.fn(),
    createLiteratureLink: vi.fn(),
    listLinksForSignal: vi.fn(),
    updateLiteratureLink: vi.fn(),
    recordAuditEvent: vi.fn(),
    getAuditEventsForSignal: vi.fn(),
    createExportArtifact: vi.fn(),
    getExportArtifact: vi.fn(),
    listExportArtifacts: vi.fn(),
    ...overrides,
  } as SafetyRepository
}

describe('SafetyImportService review workflow', () => {
  it('updates an existing open signal instead of creating a duplicate candidate for the same product-event pair', async () => {
    const existingSignal = {
      id: 'sig-open',
      sourceVersionId: 'src-old',
      productId: 'prod-1',
      eventId: 'evt-1',
      state: 'monitor' as const,
      confidence: 0.61,
      faeers_count: 6,
      literature_count: 0,
      notes: 'Existing signal',
      assignedToUser: 'pv-reviewer-1',
      createdAt: new Date('2026-05-01T00:00:00.000Z'),
      updatedAt: new Date('2026-05-02T00:00:00.000Z'),
    }

    const repo = createRepoMock({
      createImport: vi.fn().mockResolvedValue({
        id: 'imp-2',
        sourceType: 'FAERS',
        importedByUser: 'pv-admin-1',
        importedAt: new Date('2026-05-06T12:00:00.000Z'),
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        totalRecords: 1,
        successfulRecords: 1,
        failedRecords: 0,
      }),
      createSourceVersion: vi.fn().mockResolvedValue({
        id: 'src-new',
        importId: 'imp-2',
        sourceType: 'FAERS',
        sourceVersion: 'FAERS-2026-05-06-run-2',
        recordCount: 1,
        importedAt: new Date('2026-05-06T12:00:00.000Z'),
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
      }),
      listDetectionRules: vi.fn().mockResolvedValue([
        {
          id: 'rule-strong',
          productId: 'prod-1',
          eventId: 'evt-1',
          minimumFaeersCount: 5,
          minimumLiteratureCount: 0,
          confidenceThreshold: 0.7,
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]),
      listCandidateSignals: vi.fn().mockResolvedValue([existingSignal]),
      updateCandidateSignal: vi.fn().mockImplementation(async (_signalId, updates) => ({
        ...existingSignal,
        ...updates,
        updatedAt: new Date('2026-05-06T12:01:00.000Z'),
      })),
      createCandidateSignal: vi.fn(),
    })

    const service = new SafetyImportService(repo)

    const result = await service.executeFaersImport({
      trigger: 'scheduled',
      sourceVersion: 'FAERS-2026-05-06-run-2',
      importedByUser: 'pv-admin-1',
      completedAt: new Date('2026-05-06T12:01:00.000Z'),
      importWindow: {
        start: new Date('2026-05-01T00:00:00.000Z'),
        end: new Date('2026-05-06T00:00:00.000Z'),
      },
      rows: [
        {
          productId: 'prod-1',
          eventId: 'evt-1',
          faersCount: 8,
          confidence: 0.82,
        },
      ],
    })

    expect(repo.createCandidateSignal).not.toHaveBeenCalled()
    expect(repo.updateCandidateSignal).toHaveBeenCalledTimes(1)
    expect(repo.updateCandidateSignal).toHaveBeenCalledWith(
      'sig-open',
      expect.objectContaining({
        sourceVersionId: 'src-new',
        confidence: 0.82,
        faeers_count: 8,
      }),
    )
    expect(result.summary.createdCount).toBe(0)
    expect(result.summary.skippedDuplicateCount).toBe(1)
  })

  it('requires assignment before transitioning a signal into in_review', async () => {
    const repo = createRepoMock({
      getCandidateSignal: vi.fn().mockResolvedValue({
        id: 'sig-unassigned',
        sourceVersionId: 'src-1',
        productId: 'prod-1',
        eventId: 'evt-1',
        state: 'candidate',
        confidence: 0.82,
        faeers_count: 8,
        literature_count: 0,
        assignedToUser: undefined,
        createdAt: new Date('2026-05-06T12:00:00.000Z'),
        updatedAt: new Date('2026-05-06T12:01:00.000Z'),
      }),
      recordTransition: vi.fn(),
      updateCandidateSignal: vi.fn(),
    })

    const service = new SafetyImportService(repo)

    await expect(
      service.transitionSignal({
        signalId: 'sig-unassigned',
        toState: 'in_review',
        actor: 'pv-reviewer-2',
        actorRole: 'pv_reviewer',
        rationale: 'Start review',
      }),
    ).rejects.toThrow(/assignment.*in_review/i)

    expect(repo.recordTransition).not.toHaveBeenCalled()
    expect(repo.updateCandidateSignal).not.toHaveBeenCalled()
  })
})