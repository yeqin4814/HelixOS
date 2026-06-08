"use client"

import { cn } from "@/lib/utils"
import { CopilotKit, useAgent } from "@copilotkit/react-core/v2"

import { SafetyCommandBar } from "../agent/SafetyCommandBar"
import { parseSafetyAgentState } from "../agent/agent-state"
import { useSafetyWorkspaceState } from "./use-safety-workspace-state"
import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"
import { SafetyWorkflowSidebar } from "./SafetyWorkflowSidebar"
import { NextStepCard } from "./NextStepCard"
import { SafetyHeaderBar } from "./SafetyHeaderBar"
import { SafetyMainPanel } from "./SafetyMainPanel"
import { SafetyAgentCaseSurface } from "./SafetyAgentCaseSurface"
import { SafetyAuxRail } from "./SafetyAuxRail"
import { scrollToSafetyCommandBar, scrollToSafetyMainPanel } from "./scroll-helpers"
import { useSafetySignals } from "../hooks/use-safety-signals"
import { useOptionalAuth } from "../hooks/use-optional-auth"
import { useSafetyBootstrapData } from "../hooks/use-safety-bootstrap-data"
import { buildWorkflowGuide } from "../workflow/build-workflow-guide"
import { useSafetyWorkspaceFilters } from "../hooks/use-safety-workspace-filters"
import { useSafetySignalActions } from "../hooks/use-safety-signal-actions"
import { useSafetySignalSelection } from "../hooks/use-safety-signal-selection"
import { useAmbientCaseTimeline } from "../hooks/use-ambient-case-timeline"
import { useSafetyDerivedSelectors } from "../hooks/use-safety-derived-selectors"
import { useSafetyScanReview } from "../hooks/use-safety-scan-review"

const DEFAULT_CONFIG_SNAPSHOT = {
  productCount: 0,
  eventCount: 0,
  cadenceSummary: "manual cadence",
}

const DEFAULT_DIAGNOSTICS_SNAPSHOT = {
  failedImports: [],
  extractionFailures: [],
  citationGaps: [],
}

export function SafetyWorkspace() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" enableInspector={false}>
      <SafetyWorkspaceInner />
    </CopilotKit>
  )
}

function SafetyWorkspaceInner() {
  const { agent } = useAgent({ agentId: "safety-agent" })
  const agentState = parseSafetyAgentState(agent.state)
  const { isPVScientist, user, role } = useOptionalAuth()
  const isPVAdmin = role === "pv_admin"
  const { signals, setSignals, refreshSignals } = useSafetySignals()
  const [filters, setFilters] = useSafetyWorkspaceFilters()
  const { configSnapshot, monitoredProducts, setMonitoredProducts, diagnosticsSnapshot } = useSafetyBootstrapData()
  const effectiveConfigSnapshot = configSnapshot ?? DEFAULT_CONFIG_SNAPSHOT
  const effectiveDiagnosticsSnapshot = diagnosticsSnapshot ?? DEFAULT_DIAGNOSTICS_SNAPSHOT
  const workspaceState = useSafetyWorkspaceState(signals[0]?.id)
  const { activeTab, setActiveTab, activeSignalId, selectSignal, openSignalCase, rightPanelMode, setRightPanelMode, discoveryLauncher, setDiscoveryLauncher, openReview } = workspaceState

  const {
    literatureLoadingId,
    draftLoadingId,
    exportLoading,
    updateSignal,
    assignSignalToCurrentReviewer,
    unassignSignal,
    moveSignalToInReview,
    transitionSignalState,
    reviewLiterature,
    refreshLiterature,
    generateAiDraft,
    acceptAgentAssessment,
    generateExport,
  } = useSafetySignalActions({ signals, setSignals, refreshSignals, selectSignal, user })

  const {
    products,
    events,
    assignees,
    sourcePeriods,
    filteredSignals,
    pipelineCounts,
    importSummary,
    openCount,
    candidateCount,
    reportReadyCount,
  } = useSafetyDerivedSelectors(signals, filters)

  const { scanReviewItems, stageScanReviewItem, dismissScanReviewItem, openScanReviewItem } = useSafetyScanReview({
    signals,
    refreshSignals,
    openReview,
    setRightPanelMode,
  })

  // Effective tab for view-based logic: collapse "discovery + launcher=review" to "review".
  const isReviewView = activeTab === "review" || (activeTab === "discovery" && discoveryLauncher === "review")
  const viewTab: SafetyWorkspaceTab = isReviewView ? "review" : activeTab

  const selectedSignal = useSafetySignalSelection({
    activeTab: viewTab,
    activeSignalId: activeSignalId ?? null,
    signals,
    filteredSignals,
    scanReviewItemsCount: scanReviewItems.length,
    setSignals,
    selectSignal,
  })

  const selectedSignalExportLoading =
    exportLoading && selectedSignal && exportLoading.signalId === selectedSignal.id
      ? exportLoading.format
      : null

  const {
    queuedCommand,
    clearQueuedCommand,
    activeCasePrompt,
    visibleAmbientCaseEntries,
    transcriptRootCount,
    transcriptReplyCount,
    launchDiscoveryCase,
    launchAmbientCaseFollowUp,
    recordAmbientCaseEvent,
    recordAmbientCaseMessage,
    launchAndPersistFollowUpBranch,
    updateBranchArtifactDecision,
    reuseBranchArtifact,
    resetAmbientCase,
  } = useAmbientCaseTimeline({
    agentState,
    selectedSignal,
    openReview,
    setRightPanelMode,
    updateSignal,
    user,
  })

  const activeWatchlistCount = monitoredProducts.filter((product) => product.status === "active").length
  const isStandaloneDiscovery = activeTab === "discovery" && discoveryLauncher !== "review"
  const isCanvasTab = isReviewView || activeTab === "reports"
  const showAgentCaseSurface = isReviewView && rightPanelMode === "agent" && !selectedSignal && Boolean(activeCasePrompt)
  const showAuxRail = !isStandaloneDiscovery && (!isCanvasTab || Boolean(activeSignalId))
  // viewTab is derived earlier (above useSafetySignalSelection call).

  const workflowGuide = buildWorkflowGuide({
    activeTab,
    isPVAdmin,
    activeWatchlistCount,
    candidateCount,
    selectedSignal,
    scrollToMainPanel: scrollToSafetyMainPanel,
    setActiveTab,
    openReview,
    setRightPanelMode,
    assignSignalToCurrentReviewer,
    moveSignalToInReview,
    generateAiDraft,
    generateExport,
  })

  return (
    <div className="relative min-h-[calc(100vh-theme(spacing.20))] bg-background text-foreground">
      <a
        href="#safety-main-content"
        className="sr-only absolute left-4 top-4 z-50 rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white focus:not-sr-only"
      >
        Skip to main content
      </a>

      <div className="flex w-full flex-col gap-6 px-4 pb-28 pt-6 md:px-6 xl:px-8">
        {isStandaloneDiscovery || isCanvasTab ? null : (
          <SafetyHeaderBar
            variant="page"
            activeTab={viewTab}
            setActiveTab={setActiveTab}
            activeWatchlistCount={activeWatchlistCount}
            openCount={openCount}
            candidateCount={candidateCount}
            reportReadyCount={reportReadyCount}
            onOpenCommandBar={scrollToSafetyCommandBar}
          />
        )}

        <div className={cn("grid gap-5", isStandaloneDiscovery ? "grid-cols-1" : isCanvasTab ? (showAuxRail ? "xl:grid-cols-[minmax(0,1fr)_420px]" : "grid-cols-1") : "xl:grid-cols-[260px_minmax(0,1fr)_420px]")}>
          {!isStandaloneDiscovery && !isCanvasTab ? (
            <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
              <SafetyWorkflowSidebar
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                activeWatchlistCount={activeWatchlistCount}
                reviewQueueCount={openCount}
                reportReadyCount={reportReadyCount}
              />
            </aside>
          ) : null}

          <main id="safety-main-content" className="min-w-0 space-y-5">
            {!isStandaloneDiscovery && !isCanvasTab ? <NextStepCard activeTab={activeTab} guide={workflowGuide} /> : null}

            {showAgentCaseSurface ? (
              <SafetyAgentCaseSurface
                activeTab={activeTab}
                activeCasePrompt={activeCasePrompt}
                candidateCount={candidateCount}
                activeWatchlistCount={activeWatchlistCount}
                visibleAmbientCaseEntries={visibleAmbientCaseEntries}
                transcriptRootCount={transcriptRootCount}
                transcriptReplyCount={transcriptReplyCount}
                selectedSignal={selectedSignal}
                literatureLoadingId={literatureLoadingId}
                draftLoadingId={draftLoadingId}
                onScrollToCommandBar={scrollToSafetyCommandBar}
                onResetAmbientCase={resetAmbientCase}
                onLaunchAmbientCaseFollowUp={launchAmbientCaseFollowUp}
                onCaseEvent={recordAmbientCaseEvent}
                onRefreshLiterature={refreshLiterature}
                onGenerateAiDraft={generateAiDraft}
                onAcceptAgentAssessment={acceptAgentAssessment}
              />
            ) : null}

            <SafetyMainPanel
              activeTab={activeTab}
              signals={signals}
              filteredSignals={filteredSignals}
              selectedSignal={selectedSignal}
              products={products}
              events={events}
              assignees={assignees}
              sourcePeriods={sourcePeriods}
              pipelineCounts={pipelineCounts}
              scanReviewItems={scanReviewItems}
              importSummary={importSummary}
              filters={filters}
              setFilters={setFilters}
              monitoredProducts={monitoredProducts}
              setMonitoredProducts={setMonitoredProducts}
              isPVAdmin={isPVAdmin}
              isPVScientist={isPVScientist}
              literatureLoadingId={literatureLoadingId}
              draftLoadingId={draftLoadingId}
              selectedSignalExportLoading={selectedSignalExportLoading}
              selectSignal={selectSignal}
              openSignalCase={openSignalCase}
              setActiveTab={setActiveTab}
              refreshSignals={refreshSignals}
              launchDiscoveryCase={launchDiscoveryCase}
              stageScanReviewItem={stageScanReviewItem}
              openScanReviewItem={openScanReviewItem}
              dismissScanReviewItem={dismissScanReviewItem}
              assignSignalToCurrentReviewer={assignSignalToCurrentReviewer}
              unassignSignal={unassignSignal}
              moveSignalToInReview={moveSignalToInReview}
              refreshLiterature={refreshLiterature}
              generateAiDraft={generateAiDraft}
              generateExport={generateExport}
              launchAndPersistFollowUpBranch={launchAndPersistFollowUpBranch}
              discoveryLauncher={discoveryLauncher}
              setDiscoveryLauncher={setDiscoveryLauncher}
              openReview={openReview}
            />
          </main>

          {showAuxRail ? (
            <SafetyAuxRail
              activeTab={activeTab}
              rightPanelMode={rightPanelMode}
              selectedSignal={selectedSignal}
              isPVScientist={isPVScientist}
              configSnapshot={effectiveConfigSnapshot}
              diagnosticsSnapshot={effectiveDiagnosticsSnapshot}
              literatureLoadingId={literatureLoadingId}
              draftLoadingId={draftLoadingId}
              selectedSignalExportLoading={selectedSignalExportLoading}
              currentReviewerLabel={user?.id ?? "pv-reviewer-1"}
              onAssignToMe={assignSignalToCurrentReviewer}
              onUnassign={unassignSignal}
              onMoveToInReview={moveSignalToInReview}
              onProtectedStateChange={transitionSignalState}
              onRefreshLiterature={refreshLiterature}
              onGenerateAiDraft={generateAiDraft}
              onReviewLiterature={reviewLiterature}
              onGenerateExport={generateExport}
              onAcceptAgentAssessment={acceptAgentAssessment}
              onReuseBranchArtifact={reuseBranchArtifact}
              onUpdateBranchArtifactDecision={updateBranchArtifactDecision}
              onOpenReports={() => setActiveTab("reports")}
            />
          ) : null}
        </div>
      </div>

      {!isStandaloneDiscovery ? (
        <div id="safety-command-bar">
          <SafetyCommandBar
            activeTab={activeTab}
            signalId={selectedSignal?.id}
            signalLabel={
              selectedSignal
                ? `${selectedSignal.product} / ${selectedSignal.event}`
                : undefined
            }
            onVisibleMessage={recordAmbientCaseMessage}
            queuedCommand={queuedCommand}
            onQueuedCommandHandled={clearQueuedCommand}
          />
        </div>
      ) : null}
    </div>
  )
}

