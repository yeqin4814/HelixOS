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

describe('SafetyImportService.executeFaersImport', () => {
  it('creates one source version per import run and only persists threshold-qualified candidates', async () => {
    const repo = createRepoMock({
      createImport: vi.fn().mockResolvedValue({
        id: 'imp-1',
        sourceType: 'FAERS',
        importedByUser: 'pv-admin-1',
        importedAt: new Date('2026-05-06T12:00:00.000Z'),
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        totalRecords: 120,
        successfulRecords: 120,
        failedRecords: 0,
      }),
      createSourceVersion: vi.fn().mockResolvedValue({
        id: 'src-1',
        importId: 'imp-1',
        sourceType: 'FAERS',
        sourceVersion: 'FAERS-2026-05-06-run-1',
        recordCount: 120,
        importedAt: new Date('2026-05-06T12:00:00.000Z'),
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        importWindowStart: new Date('2026-05-01T00:00:00.000Z'),
        importWindowEnd: new Date('2026-05-06T00:00:00.000Z'),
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
      listCandidateSignals: vi.fn().mockResolvedValue([]),
      createCandidateSignal: vi.fn().mockImplementation(async (data) => ({
        id: 'sig-1',
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
    })

    const service = new SafetyImportService(repo)

    const result = await service.executeFaersImport({
      trigger: 'manual',
      sourceVersion: 'FAERS-2026-05-06-run-1',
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
        {
          productId: 'prod-2',
          eventId: 'evt-2',
          faersCount: 1,
          confidence: 0.33,
        },
      ],
    })

    expect(repo.createImport).toHaveBeenCalledTimes(1)
    expect(repo.createSourceVersion).toHaveBeenCalledTimes(1)
    expect(repo.createSourceVersion).toHaveBeenCalledWith(
      expect.objectContaining({
        importWindowStart: new Date('2026-05-01T00:00:00.000Z'),
        importWindowEnd: new Date('2026-05-06T00:00:00.000Z'),
      }),
    )
    expect(repo.createCandidateSignal).toHaveBeenCalledTimes(1)
    expect(result.summary.createdCount).toBe(1)
    expect(result.summary.belowThresholdCount).toBe(1)
    expect(result.summary.sourceVersion).toBe('FAERS-2026-05-06-run-1')
  })

  it('blocks overlapping recent manual imports before creating a new import run', async () => {
    const repo = createRepoMock({
      listImports: vi.fn().mockResolvedValue([
        {
          id: 'imp-recent',
          sourceType: 'FAERS',
          importedByUser: 'pv-admin-2',
          importedAt: new Date('2026-05-06T08:00:00.000Z'),
          completedAt: new Date('2026-05-06T08:05:00.000Z'),
          totalRecords: 50,
          successfulRecords: 50,
          failedRecords: 0,
        },
      ]),
      getSourceVersionsByImport: vi.fn().mockResolvedValue([
        {
          id: 'src-recent',
          importId: 'imp-recent',
          sourceType: 'FAERS',
          sourceVersion: 'FAERS-2026-05-06-run-recent',
          recordCount: 50,
          importedAt: new Date('2026-05-06T08:00:00.000Z'),
          completedAt: new Date('2026-05-06T08:05:00.000Z'),
          importWindowStart: new Date('2026-05-01T00:00:00.000Z'),
          importWindowEnd: new Date('2026-05-06T00:00:00.000Z'),
        },
      ]),
    })

    const service = new SafetyImportService(repo)

    await expect(
      service.executeFaersImport({
        trigger: 'manual',
        sourceVersion: 'FAERS-2026-05-06-run-2',
        importedByUser: 'pv-admin-2',
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        importWindow: {
          start: new Date('2026-05-01T00:00:00.000Z'),
          end: new Date('2026-05-06T00:00:00.000Z'),
        },
        rows: [],
      }),
    ).rejects.toThrow(/recently imported/i)

    expect(repo.createImport).not.toHaveBeenCalled()
    expect(repo.createSourceVersion).not.toHaveBeenCalled()
  })

  it('allows manual imports when historical source versions do not provide overlapping windows', async () => {
    const repo = createRepoMock({
      listImports: vi.fn().mockResolvedValue([
        {
          id: 'imp-legacy',
          sourceType: 'FAERS',
          importedByUser: 'pv-admin-2',
          importedAt: new Date('2026-04-01T08:00:00.000Z'),
          completedAt: new Date('2026-04-01T08:05:00.000Z'),
          totalRecords: 50,
          successfulRecords: 50,
          failedRecords: 0,
        },
      ]),
      getSourceVersionsByImport: vi.fn().mockResolvedValue([
        {
          id: 'src-legacy',
          importId: 'imp-legacy',
          sourceType: 'FAERS',
          sourceVersion: 'FAERS-legacy-run',
          recordCount: 50,
          importedAt: new Date('2026-04-01T08:00:00.000Z'),
          completedAt: new Date('2026-04-01T08:05:00.000Z'),
        },
      ]),
      listDetectionRules: vi.fn().mockResolvedValue([]),
      createImport: vi.fn().mockResolvedValue({
        id: 'imp-new',
        sourceType: 'FAERS',
        importedByUser: 'pv-admin-2',
        importedAt: new Date('2026-05-06T12:00:00.000Z'),
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        totalRecords: 0,
        successfulRecords: 0,
        failedRecords: 0,
      }),
      createSourceVersion: vi.fn().mockResolvedValue({
        id: 'src-new',
        importId: 'imp-new',
        sourceType: 'FAERS',
        sourceVersion: 'FAERS-2026-05-06-run-2',
        recordCount: 0,
        importedAt: new Date('2026-05-06T12:00:00.000Z'),
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        importWindowStart: new Date('2026-05-01T00:00:00.000Z'),
        importWindowEnd: new Date('2026-05-06T00:00:00.000Z'),
      }),
    })

    const service = new SafetyImportService(repo)

    await expect(
      service.executeFaersImport({
        trigger: 'manual',
        sourceVersion: 'FAERS-2026-05-06-run-2',
        importedByUser: 'pv-admin-2',
        completedAt: new Date('2026-05-06T12:01:00.000Z'),
        importWindow: {
          start: new Date('2026-05-01T00:00:00.000Z'),
          end: new Date('2026-05-06T00:00:00.000Z'),
        },
        rows: [],
      }),
    ).resolves.toMatchObject({
      summary: expect.objectContaining({ sourceVersion: 'FAERS-2026-05-06-run-2' }),
    })

    expect(repo.createImport).toHaveBeenCalledTimes(1)
    expect(repo.createSourceVersion).toHaveBeenCalledTimes(1)
  })
})