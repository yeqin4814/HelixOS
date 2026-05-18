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

export interface RecordAssignmentActionInput {
  actor: string;
  actorRole: PVRole;
  signalId: string;
  previousAssignee?: string | null;
  assignedToUser?: string | null;
  rationale?: string;
}

export interface RecordExportActionInput {
  actor: string;
  actorRole: PVRole;
  signalId: string;
  artifactId: string;
  exportFormat: 'PDF' | 'DOCX' | 'CSV';
  fileName: string;
}

export interface RecordConfigChangeActionInput {
  actor: string;
  actorRole: PVRole;
  changeType: string;
  targetId: string;
  detail?: string;
}

export interface RecordLiteratureReviewActionInput {
  actor: string;
  actorRole: PVRole;
  signalId: string;
  literatureId: string;
  decision: 'accepted' | 'rejected';
  rationale?: string;
}

export interface RecordAssessmentAcceptanceActionInput {
  actor: string;
  actorRole: PVRole;
  signalId: string;
  assessmentText: string;
}

export interface RecordBranchArtifactActionInput {
  actor: string;
  actorRole: PVRole;
  signalId: string;
  artifactLabel: string;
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

  async recordAssignmentAction(input: RecordAssignmentActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'signal_assignment',
      signalId: input.signalId,
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        previousAssignee: input.previousAssignee ?? null,
        assignedToUser: input.assignedToUser ?? null,
        rationale: input.rationale,
      },
      timestamp: new Date(),
    });
  }

  async recordExportAction(input: RecordExportActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'export_generated',
      signalId: input.signalId,
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        artifactId: input.artifactId,
        exportFormat: input.exportFormat,
        fileName: input.fileName,
        signalId: input.signalId,
      },
      timestamp: new Date(),
    });
  }

  async recordConfigChangeAction(input: RecordConfigChangeActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'config_change',
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        changeType: input.changeType,
        targetId: input.targetId,
        detail: input.detail,
      },
      timestamp: new Date(),
    })
  }

  async recordLiteratureReviewAction(input: RecordLiteratureReviewActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'literature_review',
      signalId: input.signalId,
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        literatureId: input.literatureId,
        decision: input.decision,
        rationale: input.rationale,
      },
      timestamp: new Date(),
    })
  }

  async recordAssessmentAcceptanceAction(input: RecordAssessmentAcceptanceActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'config_change',
      signalId: input.signalId,
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        changeType: 'assessment_acceptance',
        assessmentText: input.assessmentText,
      },
      timestamp: new Date(),
    })
  }

  async recordBranchArtifactAction(input: RecordBranchArtifactActionInput) {
    return this.repo.recordAuditEvent({
      eventType: 'config_change',
      signalId: input.signalId,
      actor: input.actor,
      actorRole: input.actorRole,
      change: {
        changeType: 'branch_artifact_saved',
        artifactLabel: input.artifactLabel,
      },
      timestamp: new Date(),
    })
  }

  async listSignalEvents(signalId: string) {
    return this.repo.getAuditEventsForSignal(signalId);
  }
}

export const safetyAuditService = new SafetyAuditService();
