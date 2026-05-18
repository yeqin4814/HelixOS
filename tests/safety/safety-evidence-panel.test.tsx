// @vitest-environment jsdom

import React from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { SignalEvidencePanel } from "@/components/features/safety/evidence/SignalEvidencePanel"
import { type SafetySignalDisplay } from "@/components/features/safety/types"

const signal: SafetySignalDisplay = {
  id: "SIG-2426",
  product: "Cortegra",
  event: "Interstitial Lung Disease",
  state: "in_review",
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
  branchArtifacts: [
    {
      id: "SIG-2426-compare-related-signals",
      label: "Compare related signals",
      title: "Adjacent signal comparison",
      summary: "Previously saved comparison artifact.",
      rows: [
        { label: "Current signal", value: "Cortegra / Interstitial Lung Disease" },
        { label: "Priority", value: "critical" },
      ],
      generatedAt: "2026-05-11",
    },
  ],
}

describe("SignalEvidencePanel", () => {
  it("shows saved branch artifacts as reusable workflow inputs", () => {
    const onReuseBranchArtifact = vi.fn()
    const onUpdateBranchArtifactDecision = vi.fn()
    const onOpenReportArtifact = vi.fn()

    render(
      <SignalEvidencePanel
        signal={signal}
        onReuseBranchArtifact={onReuseBranchArtifact}
        onUpdateBranchArtifactDecision={onUpdateBranchArtifactDecision}
        onOpenReportArtifact={onOpenReportArtifact}
      />,
    )

    expect(screen.getByText(/saved workflow artifacts/i)).toBeTruthy()
    expect(screen.getByText(/adjacent signal comparison/i)).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /^relevant$/i }))
    fireEvent.click(screen.getByRole("button", { name: /reuse in agent workflow/i }))
    fireEvent.click(screen.getByRole("button", { name: /open report artifact/i }))

    expect(onUpdateBranchArtifactDecision).toHaveBeenCalledWith(signal.branchArtifacts?.[0], "accepted")
    expect(onReuseBranchArtifact).toHaveBeenCalledWith(signal.branchArtifacts?.[0])
    expect(onOpenReportArtifact).toHaveBeenCalled()
  })
})