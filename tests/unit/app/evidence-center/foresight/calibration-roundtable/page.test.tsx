// @vitest-environment jsdom
import React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import CalibrationRoundtablePage from "@/app/evidence-center/foresight/calibration-roundtable/page"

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

describe("CalibrationRoundtablePage", () => {
  it("renders calibration roundtable subpage with generate calibration log primary action", () => {
    render(<CalibrationRoundtablePage />)

    expect(screen.getByText(/^Calibration Roundtable · Prediction Ledger$/i)).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Generate calibration log$/i })).toBeTruthy()
  })

  it("keeps calibration ledger hidden until generation is triggered", () => {
    render(<CalibrationRoundtablePage />)

    expect(screen.queryByText(/^Calibration ledger$/i)).toBeNull()

    fireEvent.click(screen.getAllByRole("button", { name: /^Track signal$/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate calibration log$/i }))

    expect(screen.getByText(/^Calibration ledger$/i)).toBeTruthy()
    expect(screen.getByText(/Current confidence posture: 71% weighted reliability/i)).toBeTruthy()
  })

  it("reveals expiry and falsification details only when requested", () => {
    render(<CalibrationRoundtablePage />)

    fireEvent.click(screen.getAllByRole("button", { name: /^Track signal$/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate calibration log$/i }))

    expect(screen.queryByText(/Expiry rule:/i)).toBeNull()
    expect(screen.queryByText(/Falsification trigger:/i)).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: /^Show expiry rules$/i }))
    fireEvent.click(screen.getByRole("button", { name: /^Show falsification triggers$/i }))

    expect(screen.getByText(/Expiry rule:/i)).toBeTruthy()
    expect(screen.getByText(/Falsification trigger:/i)).toBeTruthy()
  })
})
