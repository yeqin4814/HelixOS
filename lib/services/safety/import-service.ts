import { db, createSafetyRepository } from '@/packages/core/db/src';
import type {
  PVRole,
  SafetyCandidateSignal,
  SafetyRepository,
  SafetySignalState,
  SafetySourceVersion,
  SafetySourceType,
} from '@helix/core-domain';
import {
  buildSafetySignalNotesEnvelope,
  type PersistedSignalAssessment,
  type PersistedSignalBranchArtifact,
} from '@/lib/safety/signal-notes';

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

export interface AssignSignalInput {
  signalId: string;
  assignedToUser?: string | null;
}

export interface ExecuteFaersImportRow {
  productId: string;
  eventId: string;
  faersCount: number;
  confidence: number;
}

export interface ExecuteFaersImportInput {
  trigger: 'scheduled' | 'manual';
  sourceVersion: string;
  importedByUser: string;
  completedAt: Date;
  importWindow: {
    start: Date;
    end: Date;
  };
  rows: ExecuteFaersImportRow[];
}

export interface ExecuteFaersImportResult {
  import: SafetyImportManifest;
  summary: {
    createdCount: number;
    belowThresholdCount: number;
    skippedDuplicateCount: number;
    sourceVersion: string;
  };
}

export interface SafetySignalListItem extends SafetyCandidateSignal {
  productName: string;
  eventName: string;
  sourceVersion: string;
  sourcePeriod: string;
}

export class SafetyImportService {
  constructor(private readonly repo: SafetyRepository = createSafetyRepository(db)) {}

  async executeFaersImport(input: ExecuteFaersImportInput): Promise<ExecuteFaersImportResult> {
    await this.assertImportWindowIsAllowed(input);

    const qualifiedRows = await this.evaluateFaersRows(input.rows);
    const importRecord = await this.repo.createImport({
      sourceType: 'FAERS',
      importedByUser: input.importedByUser,
      completedAt: input.completedAt,
      totalRecords: input.rows.length,
      successfulRecords: input.rows.length,
      failedRecords: 0,
      errorSummary: undefined,
    });

    const sourceVersion = await this.repo.createSourceVersion({
      importId: importRecord.id,
      sourceType: 'FAERS',
      sourceVersion: input.sourceVersion,
      recordCount: input.rows.length,
      importedAt: importRecord.importedAt,
      completedAt: input.completedAt,
      importWindowStart: input.importWindow.start,
      importWindowEnd: input.importWindow.end,
    });

    let skippedDuplicateCount = 0;

    for (const row of qualifiedRows) {
      const existingOpenSignal = await this.findOpenSignal(row.productId, row.eventId);
      if (existingOpenSignal) {
        skippedDuplicateCount += 1;
        await this.repo.updateCandidateSignal(existingOpenSignal.id, {
          sourceVersionId: sourceVersion.id,
          confidence: row.confidence,
          faeers_count: row.faersCount,
          notes: this.buildSignalNotes(row.primaryRuleId, existingOpenSignal.notes),
        });
        continue;
      }

      await this.repo.createCandidateSignal({
        sourceVersionId: sourceVersion.id,
        productId: row.productId,
        eventId: row.eventId,
        state: 'candidate',
        confidence: row.confidence,
        faeers_count: row.faersCount,
        literature_count: 0,
        notes: this.buildSignalNotes(row.primaryRuleId),
        assignedToUser: undefined,
      });
    }

    const manifest = this.toManifest(importRecord, sourceVersion);
    if (!manifest) {
      throw new Error('Failed to create import manifest');
    }

    return {
      import: manifest,
      summary: {
        createdCount: qualifiedRows.length - skippedDuplicateCount,
        belowThresholdCount: input.rows.length - qualifiedRows.length,
        skippedDuplicateCount,
        sourceVersion: input.sourceVersion,
      },
    };
  }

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
    const imports = (await this.repo.listImports()) ?? [];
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

  async listSignalsWithContext(filters?: {
    state?: SafetySignalState;
    productId?: string;
    sourceVersionId?: string;
  }): Promise<SafetySignalListItem[]> {
    const [signals, products, events] = await Promise.all([
      this.repo.listCandidateSignals(filters),
      this.repo.listMonitoredProducts(),
      this.repo.listMonitoredEvents(),
    ]);

    const productById = new Map(products.map((product) => [product.id, product.name]));
    const eventById = new Map(events.map((event) => [event.id, event.meddraPreferredTerm]));
    const sourceVersionIds = [...new Set(signals.map((signal) => signal.sourceVersionId))];
    const sourceVersions = await Promise.all(
      sourceVersionIds.map(async (sourceVersionId) => [sourceVersionId, await this.repo.getSourceVersion(sourceVersionId)] as const),
    );
    const sourceVersionById = new Map(sourceVersions);

    return signals.map((signal) => {
      const sourceVersion = sourceVersionById.get(signal.sourceVersionId) ?? null;
      return {
        ...signal,
        productName: productById.get(signal.productId) ?? signal.productId,
        eventName: eventById.get(signal.eventId) ?? signal.eventId,
        sourceVersion: sourceVersion?.sourceVersion ?? signal.sourceVersionId,
        sourcePeriod: this.formatSourcePeriod(sourceVersion),
      };
    });
  }

  async getSignalDetail(signalId: string) {
    const signal = await this.repo.getCandidateSignal(signalId);
    if (!signal) {
      return null;
    }

    const transitions = await this.repo.getTransitionsForSignal(signalId);
    return { signal, transitions };
  }

  async assignSignal(input: AssignSignalInput) {
    const signal = await this.repo.getCandidateSignal(input.signalId);
    if (!signal) {
      throw new Error(`Signal ${input.signalId} not found`);
    }

    return this.repo.updateCandidateSignal(input.signalId, {
      assignedToUser: input.assignedToUser ?? null,
    });
  }

  async acceptAssessment(signalId: string, assessment: PersistedSignalAssessment) {
    const signal = await this.repo.getCandidateSignal(signalId);
    if (!signal) {
      throw new Error(`Signal ${signalId} not found`);
    }

    return this.repo.updateCandidateSignal(signalId, {
      notes: buildSafetySignalNotesEnvelope({
        existingNotes: signal.notes,
        acceptedAssessment: assessment,
      }),
    });
  }

  async saveBranchArtifact(signalId: string, artifact: PersistedSignalBranchArtifact) {
    const signal = await this.repo.getCandidateSignal(signalId);
    if (!signal) {
      throw new Error(`Signal ${signalId} not found`);
    }

    return this.repo.updateCandidateSignal(signalId, {
      notes: buildSafetySignalNotesEnvelope({
        existingNotes: signal.notes,
        branchArtifact: artifact,
      }),
    });
  }

  async transitionSignal(input: TransitionSignalInput) {
    const signal = await this.repo.getCandidateSignal(input.signalId);
    if (!signal) {
      throw new Error(`Signal ${input.signalId} not found`);
    }

    if (input.toState === 'in_review' && !signal.assignedToUser) {
      throw new Error('Assignment is required before moving a signal to in_review');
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

  private async assertImportWindowIsAllowed(input: ExecuteFaersImportInput): Promise<void> {
    if (input.trigger !== 'manual') {
      return;
    }

    const imports = (await this.repo.listImports()) ?? [];
    const faersImports = imports.filter(
      (importRecord) => importRecord.sourceType === 'FAERS' && importRecord.completedAt,
    );

    for (const importRecord of faersImports) {
      const sourceVersions = await this.repo.getSourceVersionsByImport(importRecord.id);
      const matchingWindow = sourceVersions.some(
        (sourceVersion) => this.doImportWindowsOverlap(sourceVersion, input),
      );

      if (matchingWindow) {
        throw new Error('FAERS import window was recently imported');
      }
    }
  }

  private doImportWindowsOverlap(
    existingSourceVersion: SafetySourceVersion,
    input: ExecuteFaersImportInput,
  ) {
    if (existingSourceVersion.sourceVersion === input.sourceVersion) {
      return true;
    }

    if (!existingSourceVersion.importWindowStart || !existingSourceVersion.importWindowEnd) {
      return false;
    }

    return existingSourceVersion.importWindowStart <= input.importWindow.end
      && input.importWindow.start <= existingSourceVersion.importWindowEnd;
  }

  private formatSourcePeriod(sourceVersion: SafetySourceVersion | null) {
    if (!sourceVersion) {
      return 'Unknown import window';
    }

    if (sourceVersion.importWindowStart && sourceVersion.importWindowEnd) {
      const start = sourceVersion.importWindowStart.toISOString().slice(0, 10);
      const end = sourceVersion.importWindowEnd.toISOString().slice(0, 10);
      return `${start} to ${end}`;
    }

    return sourceVersion.completedAt.toISOString().slice(0, 10);
  }

  private async evaluateFaersRows(rows: ExecuteFaersImportRow[]) {
    const rules = await this.repo.listDetectionRules();

    return rows
      .map((row) => {
        const matchingRules = rules.filter(
          (rule) =>
            rule.productId === row.productId &&
            rule.eventId === row.eventId &&
            row.faersCount >= rule.minimumFaeersCount &&
            row.confidence >= rule.confidenceThreshold,
        );

        if (matchingRules.length === 0) {
          return null;
        }

        const strongestRule = matchingRules.sort((left, right) => {
          if (right.confidenceThreshold !== left.confidenceThreshold) {
            return right.confidenceThreshold - left.confidenceThreshold;
          }
          return right.minimumFaeersCount - left.minimumFaeersCount;
        })[0];

        return {
          ...row,
          primaryRuleId: strongestRule.id,
        };
      })
      .filter((value): value is ExecuteFaersImportRow & { primaryRuleId: string } => Boolean(value));
  }

  private async findOpenSignal(productId: string, eventId: string) {
    const signals = await this.repo.listCandidateSignals({ productId });
    return signals.find(
      (signal) =>
        signal.eventId === eventId &&
        ['candidate', 'in_review', 'monitor'].includes(signal.state),
    );
  }

  private buildSignalNotes(primaryRuleId?: string, existingNotes?: string) {
    const nextNote = primaryRuleId ? `Primary detection rule: ${primaryRuleId}` : undefined;
    if (!existingNotes) {
      return nextNote;
    }
    if (!nextNote || existingNotes.includes(nextNote)) {
      return existingNotes;
    }
    return `${existingNotes}\n${nextNote}`;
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
