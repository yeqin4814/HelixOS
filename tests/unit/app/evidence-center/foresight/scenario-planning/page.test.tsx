// @vitest-environment jsdom
import React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import ScenarioPlanningPage from "@/app/evidence-center/foresight/scenario-planning/page"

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

describe("ScenarioPlanningPage", () => {
  it("renders scenario planning subpage with branch generation primary action", () => {
    render(<ScenarioPlanningPage />)

    expect(screen.getByText(/^Scenario Planning · Branch Generation$/i)).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Generate branch set$/i })).toBeTruthy()
  })

  it("keeps generated branch set hidden until generation is triggered", () => {
    render(<ScenarioPlanningPage />)

    expect(screen.queryByText(/^Fast Coverage Stabilization$/i)).toBeNull()

    fireEvent.click(screen.getAllByRole("button", { name: /^Select seed$/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate branch set$/i }))

    expect(screen.getByText(/^Fast Coverage Stabilization$/i)).toBeTruthy()
    expect(screen.getByText(/^Balanced Evidence Hedge$/i)).toBeTruthy()
    expect(screen.getByText(/^Competitive Reset Push$/i)).toBeTruthy()
  })

  it("reveals assumptions and uncertainty only when requested", () => {
    render(<ScenarioPlanningPage />)

    fireEvent.click(screen.getAllByRole("button", { name: /^Select seed$/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate branch set$/i }))

    expect(screen.queryByText(/Payer policy language stays directionally stable for the next two cycles\./i)).toBeNull()
    expect(screen.queryByText(/Confidence band: 68%/i)).toBeNull()

    fireEvent.click(screen.getAllByRole("button", { name: /^Refine assumptions$/i })[0])
    fireEvent.click(screen.getAllByRole("button", { name: /^Show uncertainty$/i })[0])

    expect(screen.getByText(/Payer policy language stays directionally stable for the next two cycles\./i)).toBeTruthy()
    expect(screen.getByText(/Confidence band: 68%/i)).toBeTruthy()
  })
})
