import {
  type SafetyWorkspaceRightPanelMode,
  type SafetyWorkspaceTab,
} from "../layout/use-safety-workspace-state"
import { type SafetySignalDisplay } from "../types"
import { type NextStepGuide } from "../layout/NextStepCard"

export interface WorkflowGuideInput {
  activeTab: SafetyWorkspaceTab
  isPVAdmin: boolean
  activeWatchlistCount: number
  candidateCount: number
  selectedSignal: SafetySignalDisplay | undefined
  scrollToMainPanel: () => void
  setActiveTab: (tab: SafetyWorkspaceTab) => void
  openReview: (signalId?: string) => void
  setRightPanelMode: (mode: SafetyWorkspaceRightPanelMode) => void
  assignSignalToCurrentReviewer: (signalId: string) => void | Promise<void>
  moveSignalToInReview: (signalId: string) => void | Promise<void>
  generateAiDraft: (signalId: string) => void | Promise<void>
  generateExport: (signalId: string, format: "PDF" | "DOCX") => void | Promise<void>
}

export function buildWorkflowGuide(input: WorkflowGuideInput): NextStepGuide {
  const {
    activeTab,
    isPVAdmin,
    activeWatchlistCount,
    candidateCount,
    selectedSignal,
    scrollToMainPanel,
    setActiveTab,
    openReview,
    setRightPanelMode,
    assignSignalToCurrentReviewer,
    moveSignalToInReview,
    generateAiDraft,
    generateExport,
  } = input

  if (activeTab === "discovery") {
    if (isPVAdmin && activeWatchlistCount === 0) {
      return {
        eyebrow: "Next step",
        title: "Add the first drug to the watch list",
        detail:
          "Start with a monitored product so the Safety Agent has something to scan across FAERS, PubMed, and the configured evidence sources.",
        primaryLabel: "Open watchlist workspace",
        onPrimary: scrollToMainPanel,
        secondaryLabel: "Review queue",
        onSecondary: () => openReview(),
        steps: [
          "Add a drug and active ingredient.",
          "Confirm it is marked active in the watch list.",
          "Run the first scan to populate candidate signals.",
        ],
      }
    }

    if (isPVAdmin && candidateCount === 0) {
      return {
        eyebrow: "Next step",
        title: "Trigger a scan for watched drugs",
        detail:
          "The watch list is configured. Run a multi-source scan to detect weighted candidates and route them into Review & Validate.",
        primaryLabel: "Launch scan controls",
        onPrimary: scrollToMainPanel,
        secondaryLabel: "Open review queue",
        onSecondary: () => openReview(),
        steps: [
          "Keep FAERS and PubMed enabled unless you are narrowing scope.",
          "Set the date window based on the surveillance period.",
          "Review the agent-weighted output once import completes.",
        ],
      }
    }

    if (candidateCount > 0) {
      return {
        eyebrow: "Next step",
        title: "Move fresh detections into review",
        detail:
          "Discovery has surfaced candidates. The next useful action is to triage the highest-confidence items in the review queue rather than stay in browse mode.",
        primaryLabel: "Open Review & Validate",
        onPrimary: () => openReview(),
        secondaryLabel: "Inspect detected signals",
        onSecondary: scrollToMainPanel,
        steps: [
          "Open the highest-priority candidate.",
          "Assign ownership and move it into review.",
          "Use evidence and literature to validate or monitor.",
        ],
      }
    }

    return {
      eyebrow: "Next step",
      title: "Inspect the discovery workspace",
      detail:
        "Use discovery to search existing detections and literature coverage. When new candidates appear, the review queue becomes the main work surface.",
      primaryLabel: "Focus discovery surface",
      onPrimary: scrollToMainPanel,
      steps: [
        "Search by drug or adverse event.",
        "Compare literature-heavy signals.",
        "Hand off weighted candidates to review.",
      ],
    }
  }

  if (activeTab === "review") {
    if (!selectedSignal) {
      return {
        eyebrow: "Next step",
        title: "Open the highest-priority candidate",
        detail:
          "Review is queue-first. Start with the most urgent candidate so the agent detail rail and evidence panels stay anchored on one signal.",
        primaryLabel: "Focus queue",
        onPrimary: scrollToMainPanel,
        secondaryLabel: candidateCount > 0 ? "Back to Discovery" : undefined,
        onSecondary: candidateCount > 0 ? () => setActiveTab("discovery") : undefined,
        steps: [
          "Select a candidate from the queue.",
          "Assign it to a reviewer.",
          "Advance it to in-review once accepted.",
        ],
      }
    }

    if (selectedSignal.assignee === "Unassigned") {
      return {
        eyebrow: "Next step",
        title: `Claim ${selectedSignal.product} / ${selectedSignal.event}`,
        detail:
          "This signal is still unassigned. Claiming it keeps ownership explicit and unlocks the next review state transition.",
        primaryLabel: "Assign to me",
        onPrimary: () => assignSignalToCurrentReviewer(selectedSignal.id),
        secondaryLabel: "Inspect evidence",
        onSecondary: () => setRightPanelMode("detail"),
        steps: [
          "Claim the signal.",
          "Review FAERS and literature evidence.",
          "Move it into formal review when ready.",
        ],
      }
    }

    if (selectedSignal.state === "candidate") {
      return {
        eyebrow: "Next step",
        title: "Advance the claimed signal into review",
        detail:
          "Ownership is set. Promote this candidate into active review so audit trail, literature triage, and AI drafting all align on one working state.",
        primaryLabel: "Move to in review",
        onPrimary: () => moveSignalToInReview(selectedSignal.id),
        secondaryLabel: "Check evidence rail",
        onSecondary: () => setRightPanelMode("detail"),
        steps: [
          "Validate the core signal summary.",
          "Confirm evidence supports continued review.",
          "Transition and continue in the detail rail.",
        ],
      }
    }

    return {
      eyebrow: "Next step",
      title: "Continue evidence-backed validation",
      detail:
        "The signal is already in an active review state. The central job is now evidence triage, literature refresh, and drafting a reviewer-ready assessment.",
      primaryLabel: "Generate AI draft",
      onPrimary: () => generateAiDraft(selectedSignal.id),
      secondaryLabel: "Open reports",
      onSecondary: () => setActiveTab("reports"),
      steps: [
        "Refresh literature if evidence is stale.",
        "Record reviewer rationale alongside the AI draft.",
        "Export a narrative once validation is complete.",
      ],
    }
  }

  if (selectedSignal) {
    return {
      eyebrow: "Next step",
      title: "Generate a reviewer-ready narrative",
      detail:
        "Reports should be the last mile. Use the selected signal to export a summary after evidence, rationale, and review status are in place.",
      primaryLabel: "Generate PDF summary",
      onPrimary: () => generateExport(selectedSignal.id, "PDF"),
      secondaryLabel: "Return to review",
      onSecondary: () => openReview(),
      steps: [
        "Confirm the review state and rationale are current.",
        "Generate an export artifact.",
        "Use audit and citations for traceability.",
      ],
    }
  }

  return {
    eyebrow: "Next step",
    title: "Choose a signal before drafting reports",
    detail:
      "Reports work best when they are anchored on a reviewed signal. Select a candidate from Review & Validate first, then return here for export.",
    primaryLabel: "Open review queue",
    onPrimary: () => openReview(),
    steps: [
      "Choose the signal that needs reporting.",
      "Verify evidence and reviewer rationale.",
      "Generate the final narrative artifact.",
    ],
  }
}
