// @vitest-environment jsdom
import React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import ForesightPage from "@/app/evidence-center/foresight/page"

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("ta=Cardiometabolic&product=Baxtrostat"),
}))

vi.mock("@/components/features/evidence-center/hooks/use-evidence-portfolio", () => ({
  useEvidencePortfolio: () => ({
    selectedTA: "Oncology",
    selectedProduct: "Daratumumab",
  }),
}))

vi.mock("@/components/atomic/toast", () => ({
  useToast: () => ({
    showToast: vi.fn(),
  }),
}))

describe("ForesightPage", () => {
  it("renders the launcher-first shell with concise entry copy", () => {
    render(<ForesightPage />)

    expect(screen.getByText(/^What foresight question are you asking\?$/i)).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Foresight Agent$/i })).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Launch$/i })).toBeTruthy()
  })

  it("does not render the reverted top interaction shell", () => {
    render(<ForesightPage />)

    expect(screen.queryByRole("list", { name: /foresight stages/i })).toBeNull()
    expect(screen.queryByText(/active stage action/i)).toBeNull()
    expect(screen.queryByText(/failing checks/i)).toBeNull()
  })

  it("keeps four pillars available in the launcher surface", () => {
    render(<ForesightPage />)

    const pillarList = screen.getByRole("list", { name: /foresight pillars/i })
    expect(pillarList.querySelectorAll("li")).toHaveLength(4)
    expect(screen.getByText(/^Signal Dashboard$/i)).toBeTruthy()
    expect(screen.getByText(/^Scenario Planning$/i)).toBeTruthy()
  })

  it("routes signal intake to the Signal Dashboard tool subpage", () => {
    render(<ForesightPage />)

    const toolLink = screen.getByRole("link", { name: /Signal Dashboard tool/i })
    expect(toolLink.getAttribute("href")).toBe("/evidence-center/foresight/signal-dashboard")
  })

  it("routes scenario planning to the Scenario Planning tool subpage", () => {
    render(<ForesightPage />)

    const toolLink = screen.getByRole("link", { name: /Scenario Planning tool/i })
    expect(toolLink.getAttribute("href")).toBe("/evidence-center/foresight/scenario-planning")
  })

  it("routes evidence foresight to the Evidence Foresight tool subpage", () => {
    render(<ForesightPage />)

    const toolLink = screen.getByRole("link", { name: /Evidence Foresight tool/i })
    expect(toolLink.getAttribute("href")).toBe("/evidence-center/foresight/evidence-foresight")
  })

  it("routes calibration roundtable to the Calibration Roundtable tool subpage", () => {
    render(<ForesightPage />)

    const toolLink = screen.getByRole("link", { name: /Calibration Roundtable tool/i })
    expect(toolLink.getAttribute("href")).toBe("/evidence-center/foresight/calibration-roundtable")
  })

  it("does not render signal intake controls on the main foresight page", () => {
    render(<ForesightPage />)

    expect(screen.queryByRole("list", { name: /^Priority signals$/i })).toBeNull()
    expect(screen.queryByRole("button", { name: /^Plan scenarios$/i })).toBeNull()
  })
})
