import { db, createSafetyRepository } from '@/packages/core/db/src';
import type {
  PVRole,
  SafetyRepository,
  SafetySignalState,
  SafetySourceType,
} from '@helix/core-domain';

export interface RecordImportActionInput {
  actor: string;
  actorRole: PVRole;
  importId: string;
  sourceVersionId: string;
  sourceType: SafetySourceType;
  sourceVersion: string;
}

export interface RecordTransitionActionInput {
  actor: string;
  actorRole: PVRole;
  signalId: string;
  fromState: SafetySignalState;
  toState: SafetySignalState;
  rationale: string;
}

export class SafetyAuditService {
  constructor(private readonly repo: SafetyRepository = createSafetyRepository(db)) {}

  async recordImportAction(input: RecordImportActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'config_change',
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        action: 'import_manifest_created',
        importId: input.importId,
        sourceVersionId: input.sourceVersionId,
        sourceType: input.sourceType,
        sourceVersion: input.sourceVersion,
      },
      timestamp: new Date(),
    });
  }

  async recordTransitionAction(input: RecordTransitionActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'signal_transition',
      signalId: input.signalId,
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        fromState: input.fromState,
        toState: input.toState,
        rationale: input.rationale,
      },
      timestamp: new Date(),
    });
  }

  async listSignalEvents(signalId: string) {
    return this.repo.getAuditEventsForSignal(signalId);
  }
}

export const safetyAuditService = new SafetyAuditService();
