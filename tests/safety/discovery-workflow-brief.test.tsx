// @vitest-environment jsdom

import React from "react"
import "@testing-library/jest-dom/vitest"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

vi.mock("@/components/features/safety/discovery/DrugWatchlistPanel", () => ({
  DrugWatchlistPanel: () => <div data-testid="drug-watchlist-panel">Watchlist panel</div>,
}))

vi.mock("@/components/features/safety/discovery/WatchlistScanPanel", () => ({
  WatchlistScanPanel: () => <div data-testid="watchlist-scan-panel">Scan panel</div>,
}))

import { DiscoveryTab } from "@/components/features/safety/discovery/DiscoveryTab"
import { type SafetySignalDisplay } from "@/components/features/safety/types"

const signal: SafetySignalDisplay = {
  id: "SIG-2426",
  product: "Cortegra",
  event: "Hepatotoxicity",
  state: "candidate",
  assignee: "Unassigned",
  sourceVersion: "FAERS-2026-Q2-v3",
  sourcePeriod: "2026 Q2",
  priority: "high",
  disproportionalityLabel: "PRR",
  disproportionalityValue: "2.1",
  literatureCount: 2,
  lastRefresh: "1h ago",
  summary: "Fresh candidate awaiting review.",
  evidence: [],
  timeline: [],
}

describe("DiscoveryTab workflow brief", () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it("shows a launchpad by default and hides operational panels until a workflow needs them", () => {
    render(
      <DiscoveryTab
        signals={[]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[]}
      />,
    )

    expect(screen.getAllByText(/workflows/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/jump back in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/suggested based on your work/i)).not.toBeInTheDocument()
    expect(screen.getByText(/no recent investigations yet/i)).toBeInTheDocument()
    expect(screen.queryByText(/^candidates$/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/recent detections/i)).not.toBeInTheDocument()
    expect(screen.queryByTestId("drug-watchlist-panel")).not.toBeInTheDocument()
    expect(screen.queryByTestId("watchlist-scan-panel")).not.toBeInTheDocument()
  })

  it("shows watchlist and scan controls immediately when monitored drugs are already present", () => {
    render(
      <DiscoveryTab
        signals={[]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    expect(screen.getByRole("button", { name: /^discovery$/i })).toBeInTheDocument()
    expect(screen.getByText(/1 active drug/i)).toBeInTheDocument()
    expect(screen.getByTestId("drug-watchlist-panel")).toBeInTheDocument()
    expect(screen.getByTestId("watchlist-scan-panel")).toBeInTheDocument()
  })

  it("shows support metrics inside the workflow and tool launcher", () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    expect(screen.getByText(/1 active drug/i)).toBeInTheDocument()
    expect(screen.getByText(/1 candidate/i)).toBeInTheDocument()
    expect(screen.getByText(/queue live/i)).toBeInTheDocument()
    expect(screen.getByText(/1 evidence pulse/i)).toBeInTheDocument()
    expect(screen.getByText(/1 monitored/i)).toBeInTheDocument()
  })

  it("surfaces jump back in ahead of operational panels when recent work exists", () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    const jumpBackInHeading = screen.getByText(/jump back in/i)
    const watchlistPanel = screen.getByTestId("drug-watchlist-panel")

    expect(jumpBackInHeading.compareDocumentPosition(watchlistPanel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("shows a resume latest case card above the composer when recent work exists", () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    const resumeHeading = screen.getByText(/resume latest case/i)
    const researchQuery = screen.getByLabelText(/research query/i)

    expect(screen.getAllByRole("button", { name: /cortegra - hepatotoxicity/i }).length).toBeGreaterThan(0)
    expect(resumeHeading.compareDocumentPosition(researchQuery) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("shows recent discovery searches as jump-back-in content when the watchlist is empty", () => {
    window.localStorage.setItem(
      "safety-recent-discovery-searches",
      JSON.stringify([
        {
          query: "Spironolactone adverse events",
          createdAt: "2026-05-10T19:00:00.000Z",
        },
      ]),
    )

    render(
      <DiscoveryTab
        signals={[]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[]}
      />,
    )

    expect(screen.getByText(/jump back in/i)).toBeInTheDocument()
    expect(screen.getByText(/spironolactone adverse events/i)).toBeInTheDocument()
    expect(screen.getByText(/reopen this previous discovery search/i)).toBeInTheDocument()
    expect(screen.queryByTestId("drug-watchlist-panel")).not.toBeInTheDocument()
    expect(screen.queryByTestId("watchlist-scan-panel")).not.toBeInTheDocument()
  })

  it("makes jump back in reopen the last active workflow stage", () => {
    const onSelectSignal = vi.fn()
    const onOpenSignalCase = vi.fn()
    const inReviewSignal: SafetySignalDisplay = {
      ...signal,
      state: "in_review",
    }

    render(
      <DiscoveryTab
        signals={[inReviewSignal]}
        onSelectSignal={onSelectSignal}
        onOpenSignalCase={onOpenSignalCase}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    expect(screen.getByText(/jump back in/i)).toBeInTheDocument()
    expect(screen.getAllByText(/resume the active validation workflow/i).length).toBeGreaterThan(0)

    const recentCard = screen.getAllByRole("button").find((button) => button.textContent?.includes("Resume the active validation workflow."))
    expect(recentCard).toBeDefined()

    fireEvent.click(recentCard as HTMLButtonElement)
    expect(onOpenSignalCase).toHaveBeenCalledWith("SIG-2426", "review")
    expect(onSelectSignal).not.toHaveBeenCalled()
  })

  it("focuses suggested cards on the next zone workflow", () => {
    render(
      <DiscoveryTab
        signals={[signal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    expect(screen.getByText(/review & validate/i)).toBeInTheDocument()
    expect(screen.getByText(/move the candidate into reviewer validation/i)).toBeInTheDocument()
    expect(screen.queryByText(/^candidates$/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/recent detections/i)).not.toBeInTheDocument()
  })

  it("keeps detections out of Discovery even when the watchlist workflow is active", () => {
    const mediumSignal = {
      ...signal,
      id: "SIG-2427",
      product: "Zephyr",
      event: "Hypertension",
      priority: "medium" as const,
    }
    const highSignal = {
      ...signal,
      id: "SIG-2428",
      product: "Nexium",
      event: "Renal impairment",
      priority: "high" as const,
    }
    const criticalSignal = {
      ...signal,
      id: "SIG-2429",
      product: "Paxil",
      event: "Suicidality",
      priority: "critical" as const,
    }

    // Render with signals in mixed order
    render(
      <DiscoveryTab
        signals={[mediumSignal, criticalSignal, highSignal]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        activeSignalId="SIG-2429"
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    expect(screen.queryByText(/^candidates$/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/recent detections/i)).not.toBeInTheDocument()
    expect(screen.getByTestId("drug-watchlist-panel")).toBeInTheDocument()
    expect(screen.getByTestId("watchlist-scan-panel")).toBeInTheDocument()
  })

  it("suggests report generation for signals already in review", () => {
    render(
      <DiscoveryTab
        signals={[
          {
            ...signal,
            id: "SIG-2430",
            state: "in_review",
            product: "Lunessa",
            event: "Arrhythmia",
          },
        ]}
        onSelectSignal={vi.fn()}
        isPVAdmin={true}
        monitoredProducts={[
          {
            id: "prod-1",
            name: "Cortegra",
            activeIngredient: "cortegra",
            status: "active",
          },
        ]}
      />,
    )

    expect(screen.getByText(/generate report/i)).toBeInTheDocument()
    expect(screen.getByText(/move the validated signal into report generation/i)).toBeInTheDocument()
    expect(screen.getAllByText(/lunessa/i).length).toBeGreaterThan(0)
  })
})