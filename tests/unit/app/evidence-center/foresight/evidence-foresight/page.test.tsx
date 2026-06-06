// @vitest-environment jsdom
import React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import EvidenceForesightPage from "@/app/evidence-center/foresight/evidence-foresight/page"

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

describe("EvidenceForesightPage", () => {
  it("renders evidence foresight subpage with generate memo primary action", () => {
    render(<EvidenceForesightPage />)

    expect(screen.getByText(/^Evidence Foresight · Executive Memo$/i)).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Generate memo draft$/i })).toBeTruthy()
  })

  it("keeps memo draft hidden until generation is triggered", () => {
    render(<EvidenceForesightPage />)

    expect(screen.queryByText(/^Executive memo draft$/i)).toBeNull()

    fireEvent.click(screen.getAllByRole("button", { name: /^Select signal$/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate memo draft$/i }))

    expect(screen.getByText(/^Executive memo draft$/i)).toBeTruthy()
    expect(screen.getByText(/Recommended path: Balanced Evidence Hedge/i)).toBeTruthy()
  })

  it("reveals rationale and dissent only when requested", () => {
    render(<EvidenceForesightPage />)

    fireEvent.click(screen.getAllByRole("button", { name: /^Select signal$/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate memo draft$/i }))

    expect(screen.queryByText(/Rationale pack:/i)).toBeNull()
    expect(screen.queryByText(/Dissenting view:/i)).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: /^Show rationale$/i }))
    fireEvent.click(screen.getByRole("button", { name: /^Show dissent$/i }))

    expect(screen.getByText(/Rationale pack:/i)).toBeTruthy()
    expect(screen.getByText(/Dissenting view:/i)).toBeTruthy()
  })
})
