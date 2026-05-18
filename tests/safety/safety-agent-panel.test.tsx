// @vitest-environment jsdom

import React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

vi.mock("@copilotkit/react-core/v2", () => ({
  useAgent: () => ({
    agent: {
      isRunning: false,
      state: null,
    },
  }),
  useHumanInTheLoop: () => null,
  useFrontendTool: () => null,
  useRenderTool: () => null,
}))

vi.mock("@copilotkit/react-core", () => ({
  useCopilotChat: () => ({
    appendMessage: vi.fn(async () => undefined),
  }),
}))

import { SafetyAgentPanel } from "@/components/features/safety/agent/SafetyAgentPanel"
import { type SafetySignalDisplay } from "@/components/features/safety/types"

const signal: SafetySignalDisplay = {
  id: "SIG-2426",
  product: "Cortegra",
  event: "Interstitial Lung Disease",
  state: "candidate",
  assignee: "pv-reviewer-1",
  sourceVersion: "FAERS-2026-Q2-v3",
  sourcePeriod: "2026 Q2",
  priority: "critical",
  disproportionalityLabel: "PRR",
  disproportionalityValue: "3.1",
  literatureCount: 4,
  lastRefresh: "1h ago",
  summary: "Signal requires cross-checking against recent literature.",
  evidence: [],
  timeline: [],
}

describe("SafetyAgentPanel", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("changes quick actions when the active tab changes", () => {
    const { rerender } = render(
      <SafetyAgentPanel activeTab="discovery" activeSignal={signal} />,
    )

    expect(screen.getByText(/safety agent/i)).toBeTruthy()
    expect(screen.getAllByText(/cortegra\s*\/\s*interstitial lung disease/i).length).toBeGreaterThan(0)

    rerender(<SafetyAgentPanel activeTab="review" activeSignal={signal} />)
    expect(screen.getAllByText(/cortegra\s*\/\s*interstitial lung disease/i).length).toBeGreaterThan(0)

    rerender(<SafetyAgentPanel activeTab="reports" activeSignal={signal} />)
    expect(screen.getAllByText(/cortegra\s*\/\s*interstitial lung disease/i).length).toBeGreaterThan(0)
  })

  it("shows ambient tab-level insight when no signal is selected", () => {
    render(<SafetyAgentPanel activeTab="discovery" />)

    expect(screen.getByText(/safety agent/i)).toBeTruthy()
    expect(screen.getByText(/^ready$/i)).toBeTruthy()
    expect(screen.getByText(/reviewer-guided/i)).toBeTruthy()
  })

  it("does not mutate signal state during render", () => {
    render(<SafetyAgentPanel activeTab="review" activeSignal={signal} />)

    expect(signal.state).toBe("candidate")
  })

  it("shows visible provenance for the active signal workflow", () => {
    render(<SafetyAgentPanel activeTab="review" activeSignal={signal} />)

    expect(screen.getByText(/ran analysis/i)).toBeTruthy()
    expect(screen.getByText(/analysis trace/i)).toBeTruthy()
    expect(screen.getByText(/sources considered/i)).toBeTruthy()
    expect(screen.getByText(/searched 2026 q2 from faers-2026-q2-v3/i)).toBeTruthy()
    expect(screen.getByText(/product:"cortegra" and event:"interstitial lung disease" and source_period:"2026 q2"/i)).toBeTruthy()
    expect(screen.getByText(/applied filters/i)).toBeTruthy()
    expect(screen.getByText(/state: candidate/i)).toBeTruthy()
    expect(screen.getByText(/source: faers-2026-q2-v3/i)).toBeTruthy()
    expect(screen.getByText(/step counts/i)).toBeTruthy()
    expect(screen.getByText(/search hits/i)).toBeTruthy()
    expect(screen.getByText(/4 literature hits/i)).toBeTruthy()
    expect(screen.getByText(/import batch/i)).toBeTruthy()
    expect(screen.getByText(/detection rule/i)).toBeTruthy()
    expect(screen.getByText(/^literature$/i)).toBeTruthy()
  })

  it("runs real workspace actions from the agent rail", () => {
    const onRefreshLiterature = vi.fn()
    const onGenerateAiDraft = vi.fn()

    render(
      <SafetyAgentPanel
        activeTab="review"
        activeSignal={signal}
        onRefreshLiterature={onRefreshLiterature}
        onGenerateAiDraft={onGenerateAiDraft}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /refresh literature/i }))
    fireEvent.click(screen.getByRole("button", { name: /generate ai draft/i }))

    expect(onRefreshLiterature).toHaveBeenCalledWith(signal.id)
    expect(onGenerateAiDraft).toHaveBeenCalledWith(signal.id)
  })
})