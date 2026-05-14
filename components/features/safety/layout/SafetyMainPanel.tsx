"use client"

import { DiscoveryTab, type DiscoveryLauncherKey } from "../discovery/DiscoveryTab"
import { ReviewValidateTab } from "../review/ReviewValidateTab"
import { ReportsTab } from "../reports/ReportsTab"
import {
  type PipelineStageCount,
  type SafetyBranchArtifactDisplay,
  type SafetyScanReviewItem,
  type SafetySignalDisplay,
} from "../types"
import { type SafetyMonitoredProductSnapshot } from "../hooks/use-safety-bootstrap-data"
import { type SafetyWorkspaceFilters } from "../hooks/use-safety-workspace-filters"
import { type SafetyWorkspaceTab } from "./use-safety-workspace-state"

interface SafetyMainPanelProps {
  activeTab: SafetyWorkspaceTab
  signals: SafetySignalDisplay[]
  filteredSignals: SafetySignalDisplay[]
  selectedSignal: SafetySignalDisplay | undefined
  products: string[]
  events: string[]
  assignees: string[]
  sourcePeriods: string[]
  pipelineCounts: PipelineStageCount[]
  scanReviewItems: SafetyScanReviewItem[]
  importSummary: { candidateCount: number; skippedDuplicateCount: number; sourceVersion: string } | null
  filters: SafetyWorkspaceFilters
  setFilters: React.Dispatch<React.SetStateAction<SafetyWorkspaceFilters>>
  monitoredProducts: SafetyMonitoredProductSnapshot[]
  setMonitoredProducts: React.Dispatch<React.SetStateAction<SafetyMonitoredProductSnapshot[]>>
  isPVAdmin: boolean
  isPVScientist: boolean
  literatureLoadingId: string | null
  draftLoadingId: string | null
  selectedSignalExportLoading: "PDF" | "DOCX" | null
  selectSignal: (id: string) => void
  openSignalCase: (id: string) => void
  setActiveTab: (tab: SafetyWorkspaceTab, signalIdOverride?: string | null) => void
  refreshSignals: () => Promise<SafetySignalDisplay[]>
  launchDiscoveryCase: (query: string) => void
  stageScanReviewItem: (item: SafetyScanReviewItem) => Promise<void>
  openScanReviewItem: (item: SafetyScanReviewItem) => void
  dismissScanReviewItem: (itemId: string) => void
  assignSignalToCurrentReviewer: (signalId: string) => Promise<void>
  unassignSignal: (signalId: string) => Promise<void>
  moveSignalToInReview: (signalId: string) => Promise<void>
  refreshLiterature: (signalId: string) => Promise<void>
  generateAiDraft: (signalId: string) => Promise<void>
  generateExport: (signalId: string, format: "PDF" | "DOCX") => Promise<void>
  launchAndPersistFollowUpBranch: (branch: {
    label: string
    prompt: string
    artifact: SafetyBranchArtifactDisplay
  }) => Promise<void>
  discoveryLauncher: DiscoveryLauncherKey
  setDiscoveryLauncher: (key: DiscoveryLauncherKey) => void
  openReview: (signalId?: string) => void
}

export function SafetyMainPanel(props: SafetyMainPanelProps) {
  const {
    activeTab,
    signals,
    filteredSignals,
    selectedSignal,
    products,
    events,
    assignees,
    sourcePeriods,
    pipelineCounts,
    scanReviewItems,
    importSummary,
    filters,
    setFilters,
    monitoredProducts,
    setMonitoredProducts,
    isPVAdmin,
    isPVScientist,
    literatureLoadingId,
    draftLoadingId,
    selectedSignalExportLoading,
    selectSignal,
    openSignalCase,
    setActiveTab,
    refreshSignals,
    launchDiscoveryCase,
    stageScanReviewItem,
    openScanReviewItem,
    dismissScanReviewItem,
    assignSignalToCurrentReviewer,
    unassignSignal,
    moveSignalToInReview,
    refreshLiterature,
    generateAiDraft,
    generateExport,
    launchAndPersistFollowUpBranch,
    discoveryLauncher,
    setDiscoveryLauncher,
    openReview,
  } = props

  return (
    <div id="safety-main-panel">
      {activeTab === "discovery" ? (
        <DiscoveryTab
          signals={signals}
          activeSignalId={selectedSignal?.id}
          onSelectSignal={selectSignal}
          onOpenSignalCase={openSignalCase}
          onOpenZone={setActiveTab}
          onSubmitDiscoveryQuery={launchDiscoveryCase}
          isPVAdmin={isPVAdmin}
          monitoredProducts={monitoredProducts}
          canvasMode={true}
          onScanComplete={refreshSignals}
          onStageReviewItem={stageScanReviewItem}
          selectedLauncher={discoveryLauncher}
          onLauncherChange={setDiscoveryLauncher}
          reviewSlot={
            <ReviewValidateTab
              signals={filteredSignals}
              selectedId={selectedSignal?.id}
              products={products}
              events={events}
              assignees={assignees}
              sourcePeriods={sourcePeriods}
              pipelineCounts={pipelineCounts}
              scanReviewItems={scanReviewItems}
              importSummary={importSummary}
              filters={filters}
              onSelect={selectSignal}
              onAssignToMe={assignSignalToCurrentReviewer}
              onUnassign={unassignSignal}
              onMoveToInReview={moveSignalToInReview}
              onRefreshLiterature={refreshLiterature}
              onGenerateAiDraft={generateAiDraft}
              onOpenReports={() => setActiveTab("reports")}
              onOpenScanReviewItem={openScanReviewItem}
              onDismissScanReviewItem={dismissScanReviewItem}
              literatureLoading={selectedSignal ? literatureLoadingId === selectedSignal.id : false}
              onStateChange={(state) => setFilters((current) => ({ ...current, state }))}
              onProductChange={(product) => setFilters((current) => ({ ...current, product }))}
              onEventChange={(event) => setFilters((current) => ({ ...current, event }))}
              onAssigneeChange={(assignee) => setFilters((current) => ({ ...current, assignee }))}
              onSourcePeriodChange={(sourcePeriod) => setFilters((current) => ({ ...current, sourcePeriod }))}
              onUpdatedFromImportChange={(updatedFromImportOnly) =>
                setFilters((current) => ({ ...current, updatedFromImportOnly }))
              }
            />
          }
          onProductAdded={() => {
            fetch("/api/safety/config", { credentials: "include" })
              .then((res) => (res.ok ? res.json() : null))
              .then((data: { products?: SafetyMonitoredProductSnapshot[] } | null) => {
                if (data?.products) setMonitoredProducts(data.products)
              })
              .catch(() => undefined)
          }}
        />
      ) : null}
      {activeTab === "review" ? (
        <ReviewValidateTab
          signals={filteredSignals}
          selectedId={selectedSignal?.id}
          products={products}
          events={events}
          assignees={assignees}
          sourcePeriods={sourcePeriods}
          pipelineCounts={pipelineCounts}
          scanReviewItems={scanReviewItems}
          importSummary={importSummary}
          filters={filters}
          onSelect={selectSignal}
          onAssignToMe={assignSignalToCurrentReviewer}
          onUnassign={unassignSignal}
          onMoveToInReview={moveSignalToInReview}
          onRefreshLiterature={refreshLiterature}
          onGenerateAiDraft={generateAiDraft}
          onOpenReports={() => setActiveTab("reports")}
          onOpenScanReviewItem={openScanReviewItem}
          onDismissScanReviewItem={dismissScanReviewItem}
          literatureLoading={selectedSignal ? literatureLoadingId === selectedSignal.id : false}
          onStateChange={(state) => setFilters((current) => ({ ...current, state }))}
          onProductChange={(product) => setFilters((current) => ({ ...current, product }))}
          onEventChange={(event) => setFilters((current) => ({ ...current, event }))}
          onAssigneeChange={(assignee) => setFilters((current) => ({ ...current, assignee }))}
          onSourcePeriodChange={(sourcePeriod) => setFilters((current) => ({ ...current, sourcePeriod }))}
          onUpdatedFromImportChange={(updatedFromImportOnly) =>
            setFilters((current) => ({ ...current, updatedFromImportOnly }))
          }
        />
      ) : null}
      {activeTab === "reports" ? (
        <ReportsTab
          signal={selectedSignal}
          canViewAiAudit={isPVScientist}
          onGenerateAiDraft={generateAiDraft}
          onGenerateExport={generateExport}
          onLaunchFollowUp={launchAndPersistFollowUpBranch}
          onOpenReview={() => openReview()}
          draftLoading={selectedSignal ? draftLoadingId === selectedSignal.id : false}
          exportLoading={selectedSignalExportLoading}
        />
      ) : null}
    </div>
  )
}
