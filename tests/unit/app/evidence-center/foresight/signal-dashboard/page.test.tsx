// @vitest-environment jsdom
import React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import SignalDashboardPage from "@/app/evidence-center/foresight/signal-dashboard/page"

vi.mock("@/components/features/evidence-center/hooks/use-evidence-portfolio", () => ({
  useEvidencePortfolio: () => ({
    selectedTA: "Cardiometabolic",
    selectedProduct: "Baxtrostat",
  }),
}))

vi.mock("@/components/atomic/toast", () => ({
  useToast: () => ({
    showToast: vi.fn(),
  }),
}))

describe("SignalDashboardPage", () => {
  it("renders signal intake in the tool subpage", () => {
    render(<SignalDashboardPage />)

    expect(screen.getByText(/^Signal Dashboard · Signal Intake$/i)).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Plan scenarios$/i })).toBeTruthy()
  })

  it("shows concise priority signals first, then reveals full list on demand", () => {
    render(<SignalDashboardPage />)

    const signalList = screen.getByRole("list", { name: /^Priority signals$/i })
    expect(signalList.querySelectorAll("li")).toHaveLength(3)

    fireEvent.click(screen.getByRole("button", { name: /^Show all signals$/i }))
    expect(signalList.querySelectorAll("li")).toHaveLength(4)
  })

  it("keeps evidence hidden by default and reveals it explicitly", () => {
    render(<SignalDashboardPage />)

    expect(screen.queryByText(/Regulatory briefing packet excerpt flagged endpoint generalizability gaps\./i)).toBeNull()

    fireEvent.click(screen.getAllByRole("button", { name: /^View evidence$/i })[0])
    expect(screen.getByText(/Regulatory briefing packet excerpt flagged endpoint generalizability gaps\./i)).toBeTruthy()
  })
})
