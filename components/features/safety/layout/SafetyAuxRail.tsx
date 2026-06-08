"use client"

import { AiAuditPanel } from "../audit/AiAuditPanel"
import { SignalAuditPanel } from "../audit/SignalAuditPanel"
import { SignalEvidencePanel } from "../evidence/SignalEvidencePanel"
import { SignalDetailPanel } from "../signal/SignalDetailPanel"
import { SafetyAgentPanel } from "../agent/SafetyAgentPanel"
import {
  type SafetyConfigSnapshot,
  type SafetyDiagnosticsSnapshot,
  PilotHardeningPanel,
} from "../admin/PilotHardeningPanel"
import {
  type SafetyBranchArtifactDisplay,
  type SafetySignalDisplay,
} from "../types"
import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyAuxRailProps {
  activeTab: SafetyWorkspaceTab
  rightPanelMode: "detail" | "agent"
  selectedSignal: SafetySignalDisplay | undefined
  isPVScientist: boolean
  configSnapshot: SafetyConfigSnapshot | null
  diagnosticsSnapshot: SafetyDiagnosticsSnapshot | null
  literatureLoadingId: string | null
  draftLoadingId: string | null
  selectedSignalExportLoading: "PDF" | "DOCX" | null
  currentReviewerLabel: string
  onAssignToMe: (signalId: string) => Promise<void>
  onUnassign: (signalId: string) => Promise<void>
  onMoveToInReview: (signalId: string) => Promise<void>
  onProtectedStateChange: (
    signalId: string,
    toState: "monitor" | "confirmed" | "closed",
    rationale: string,
  ) => Promise<void>
  onRefreshLiterature: (signalId: string) => Promise<void>
  onGenerateAiDraft: (signalId: string) => Promise<void>
  onReviewLiterature: (signalId: string, literatureId: string, status: "accepted" | "rejected") => void
  onGenerateExport: (signalId: string, format: "PDF" | "DOCX") => Promise<void>
  onAcceptAgentAssessment: (signalId: string, assessment: string) => Promise<void>
  onReuseBranchArtifact: (artifact: SafetyBranchArtifactDisplay) => void
  onUpdateBranchArtifactDecision: (
    artifact: SafetyBranchArtifactDisplay,
    reviewerDecision: "accepted" | "rejected" | "needs_review",
  ) => Promise<void>
  onOpenReports: () => void
}

export function SafetyAuxRail({
  activeTab,
  rightPanelMode,
  selectedSignal,
  isPVScientist,
  configSnapshot,
  diagnosticsSnapshot,
  literatureLoadingId,
  draftLoadingId,
  selectedSignalExportLoading,
  currentReviewerLabel,
  onAssignToMe,
  onUnassign,
  onMoveToInReview,
  onProtectedStateChange,
  onRefreshLiterature,
  onGenerateAiDraft,
  onReviewLiterature,
  onGenerateExport,
  onAcceptAgentAssessment,
  onReuseBranchArtifact,
  onUpdateBranchArtifactDecision,
  onOpenReports,
}: SafetyAuxRailProps) {
  return (
    <section className="space-y-5 xl:sticky xl:top-6 xl:self-start">
      {rightPanelMode === "detail" && selectedSignal ? (
        <>
          <SignalDetailPanel
            signal={selectedSignal}
            onAssignToMe={onAssignToMe}
            onUnassign={onUnassign}
            onMoveToInReview={onMoveToInReview}
            onProtectedStateChange={onProtectedStateChange}
            onRefreshLiterature={onRefreshLiterature}
            onGenerateAiDraft={onGenerateAiDraft}
            onReviewLiterature={onReviewLiterature}
            onGenerateExport={onGenerateExport}
            currentReviewerLabel={currentReviewerLabel}
            literatureLoading={literatureLoadingId === selectedSignal.id}
            draftLoading={draftLoadingId === selectedSignal.id}
            exportLoading={selectedSignalExportLoading}
          />
          <SafetyAgentPanel
            activeTab={activeTab}
            activeSignal={selectedSignal}
            onRefreshLiterature={onRefreshLiterature}
            onGenerateAiDraft={onGenerateAiDraft}
            onAssessmentAccepted={(assessment) => onAcceptAgentAssessment(selectedSignal.id, assessment)}
            literatureLoading={literatureLoadingId === selectedSignal.id}
            draftLoading={draftLoadingId === selectedSignal.id}
          />
          <SignalEvidencePanel
            signal={selectedSignal}
            onReuseBranchArtifact={onReuseBranchArtifact}
            onUpdateBranchArtifactDecision={onUpdateBranchArtifactDecision}
            onOpenReportArtifact={onOpenReports}
          />
          {activeTab === "reports" ? (
            <AiAuditPanel
              entries={selectedSignal.timeline.filter((entry) => entry.source === "ai")}
              canView={isPVScientist}
            />
          ) : null}
          <SignalAuditPanel signalId={selectedSignal.id} fallbackTimeline={selectedSignal.timeline} />
          {activeTab !== "reports" ? (
            <PilotHardeningPanel configSnapshot={configSnapshot} diagnosticsSnapshot={diagnosticsSnapshot} />
          ) : null}
        </>
      ) : (
        <SafetyAgentPanel
          activeTab={activeTab}
          activeSignal={selectedSignal}
          onRefreshLiterature={onRefreshLiterature}
          onGenerateAiDraft={onGenerateAiDraft}
          onAssessmentAccepted={selectedSignal ? (assessment) => onAcceptAgentAssessment(selectedSignal.id, assessment) : undefined}
          literatureLoading={selectedSignal ? literatureLoadingId === selectedSignal.id : false}
          draftLoading={selectedSignal ? draftLoadingId === selectedSignal.id : false}
        />
      )}
    </section>
  )
}
