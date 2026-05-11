// @vitest-environment jsdom

import React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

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
      <SafetyAgentPanel activeTab="discovery" activeSignal={signal} mode="agent" onModeChange={vi.fn()} />,
    )

    expect(screen.getByRole("button", { name: /search pubmed/i })).toBeTruthy()

    rerender(<SafetyAgentPanel activeTab="review" activeSignal={signal} mode="agent" onModeChange={vi.fn()} />)
    expect(screen.getByRole("button", { name: /summarize signal/i })).toBeTruthy()

    rerender(<SafetyAgentPanel activeTab="reports" activeSignal={signal} mode="agent" onModeChange={vi.fn()} />)
    expect(screen.getByRole("button", { name: /draft narrative/i })).toBeTruthy()
  })

  it("shows ambient tab-level insight when no signal is selected", () => {
    render(<SafetyAgentPanel activeTab="discovery" mode="agent" onModeChange={vi.fn()} />)

    expect(screen.getByText(/new literature clusters overlap with the monitored portfolio/i)).toBeTruthy()
    expect(screen.queryByText(/ambient guidance only until a signal is selected/i)).toBeNull()
  })

  it("emits suggestion payloads only and never mutates signal state directly", () => {
    const onSuggestion = vi.fn()
    render(
      <SafetyAgentPanel
        activeTab="review"
        activeSignal={signal}
        mode="agent"
        onModeChange={vi.fn()}
        onSuggestion={onSuggestion}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /draft assessment/i }))

    expect(onSuggestion).toHaveBeenCalledTimes(1)
    expect(onSuggestion.mock.calls[0][0]).toMatchObject({
      title: "Draft Assessment",
      kind: "draft",
    })
    expect(signal.state).toBe("candidate")
  })
})