import { db, createSafetyRepository } from '@/packages/core/db/src';
import type {
  PVRole,
  SafetyRepository,
  SafetySignalState,
  SafetySourceType,
} from '@helix/core-domain';

export interface CreateImportManifestInput {
  sourceType: SafetySourceType;
  sourceVersion: string;
  importedByUser: string;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  errorSummary?: string;
  completedAt: Date;
}

export interface SafetyImportManifest {
  importId: string;
  sourceVersionId: string;
  sourceType: SafetySourceType;
  sourceVersion: string;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  status: 'pending' | 'completed' | 'failed';
  statusLabel: string;
  importedAt: Date;
  completedAt?: Date;
  errorSummary?: string;
}

export interface TransitionSignalInput {
  signalId: string;
  toState: SafetySignalState;
  actor: string;
  actorRole: PVRole;
  rationale: string;
}

export class SafetyImportService {
  constructor(private readonly repo: SafetyRepository = createSafetyRepository(db)) {}

  async createImportManifest(input: CreateImportManifestInput): Promise<SafetyImportManifest> {
    const importRecord = await this.repo.createImport({
      sourceType: input.sourceType,
      importedByUser: input.importedByUser,
      completedAt: input.completedAt,
      totalRecords: input.totalRecords,
      successfulRecords: input.successfulRecords,
      failedRecords: input.failedRecords,
      errorSummary: input.errorSummary,
    });

    const sourceVersion = await this.repo.createSourceVersion({
      importId: importRecord.id,
      sourceType: input.sourceType,
      sourceVersion: input.sourceVersion,
      recordCount: input.totalRecords,
      importedAt: importRecord.importedAt,
      completedAt: input.completedAt,
    });

    return this.toManifest(importRecord, sourceVersion)!
  }

  async listImportManifests(): Promise<SafetyImportManifest[]> {
    const imports = await this.repo.listImports();
    const manifests = await Promise.all(
      imports.map(async (importRecord) => {
        const [latestSourceVersion] = await this.repo.getSourceVersionsByImport(importRecord.id);
        return this.toManifest(importRecord, latestSourceVersion);
      }),
    );

    return manifests.filter((value): value is SafetyImportManifest => Boolean(value));
  }

  async listSignals(filters?: { state?: SafetySignalState; productId?: string; sourceVersionId?: string }) {
    return this.repo.listCandidateSignals(filters);
  }

  async getSignalDetail(signalId: string) {
    const signal = await this.repo.getCandidateSignal(signalId);
    if (!signal) {
      return null;
    }

    const transitions = await this.repo.getTransitionsForSignal(signalId);
    return { signal, transitions };
  }

  async transitionSignal(input: TransitionSignalInput) {
    const signal = await this.repo.getCandidateSignal(input.signalId);
    if (!signal) {
      throw new Error(`Signal ${input.signalId} not found`);
    }

    const transition = await this.repo.recordTransition({
      signalId: input.signalId,
      fromState: signal.state,
      toState: input.toState,
      actor: input.actor,
      actorRole: input.actorRole,
      rationale: input.rationale,
    });

    const updatedSignal = await this.repo.updateCandidateSignal(input.signalId, {
      state: input.toState,
    });

    return { signal: updatedSignal, transition };
  }

  private toManifest(importRecord: Awaited<ReturnType<SafetyRepository['createImport']>>, sourceVersion?: Awaited<ReturnType<SafetyRepository['createSourceVersion']>> | null): SafetyImportManifest | null {
    if (!sourceVersion) {
      return null;
    }

    const status = importRecord.failedRecords > 0 ? 'failed' : importRecord.completedAt ? 'completed' : 'pending';
    const statusLabel = importRecord.failedRecords > 0
      ? importRecord.errorSummary ?? `${importRecord.failedRecords} records failed during import`
      : status === 'completed'
        ? 'Import completed successfully'
        : 'Import is still processing';

    return {
      importId: importRecord.id,
      sourceVersionId: sourceVersion.id,
      sourceType: importRecord.sourceType,
      sourceVersion: sourceVersion.sourceVersion,
      totalRecords: importRecord.totalRecords,
      successfulRecords: importRecord.successfulRecords,
      failedRecords: importRecord.failedRecords,
      status,
      statusLabel,
      importedAt: importRecord.importedAt,
      completedAt: importRecord.completedAt,
      errorSummary: importRecord.errorSummary,
    };
  }
}

export const safetyImportService = new SafetyImportService();
