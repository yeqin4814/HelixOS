// @vitest-environment jsdom
import React from "react"
import { render, screen, fireEvent } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { EvidenceHubLandingV3 } from "@/components/features/evidence-center/EvidenceHubLandingV3"

const push = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push,
  }),
}))

vi.mock("@/components/features/evidence-center/hooks/use-evidence-portfolio", () => ({
  useEvidencePortfolio: () => ({
    selectedTA: "Oncology",
    setSelectedTA: vi.fn(),
    selectedProduct: "Daratumumab",
    setSelectedProduct: vi.fn(),
    filteredStudies: [
      { id: "study-1", title: "Mock Study", type: "Exploratory", lastModified: "2h ago" },
    ],
    currentStrategy: {
      pillars: [
        {
          gaps: [
            {
              id: "gap-1",
              title: "Mock Gap",
              stakeholderFocus: ["hcp"],
              severity: "High",
            },
          ],
        },
      ],
    },
  }),
}))

describe("EvidenceHubLandingV3", () => {
  it("renders the minimal launcher copy from the approved mock instead of the portfolio dashboard", () => {
    render(
      <EvidenceHubLandingV3
        onInitiateStudy={vi.fn()}
        onResumeStudy={vi.fn()}
        onOpenEvidenceAgent={vi.fn()}
        onOpenIEPSynthesis={vi.fn()}
        onOpenMedicalIntelligence={vi.fn()}
        onOpenStudyTemplates={vi.fn()}
      />
    )

    expect(screen.getByText(/^What would you like to study today\?$/i)).toBeTruthy()
    expect(screen.getByText(/compare baxtrostat against spironolactone for resistant hypertension/i)).toBeTruthy()
    expect(screen.getByRole("button", { name: /^Evidence Agent$/ })).toBeTruthy()
    expect(screen.getByText(/^Extended thinking$/)).toBeTruthy()
    expect(screen.getByText(/^Tools$/)).toBeTruthy()
    expect(screen.getByText(/^Launch$/)).toBeTruthy()
    expect(screen.getByText(/^Find papers$/)).toBeTruthy()
    expect(screen.getByText(/^Medical Intelligence$/)).toBeTruthy()
    expect(screen.getByText(/^Study Templates$/)).toBeTruthy()
    expect(screen.getByText(/^IEP synthesis$/)).toBeTruthy()
    expect(screen.getByText(/^Recents$/)).toBeTruthy()
    expect(screen.queryByText(/^Research agent$/)).toBeNull()
    expect(screen.queryByText(/^Extract data$/)).toBeNull()
    expect(screen.queryByText(/^Home$/)).toBeNull()
    expect(screen.queryByText(/^Workbench$/)).toBeNull()
    expect(screen.queryByText(/^Review$/)).toBeNull()
    expect(screen.queryByText(/active portfolio/i)).toBeNull()
    expect(screen.queryByText(/^Discover$/)).toBeNull()
    expect(screen.queryByText(/strategy context is deferred/i)).toBeNull()
  })

  it("uses a single dark-mode-aware launcher shell with a 2x2 tools panel", () => {
    const { container } = render(
      <EvidenceHubLandingV3
        onInitiateStudy={vi.fn()}
        onResumeStudy={vi.fn()}
        onOpenEvidenceAgent={vi.fn()}
        onOpenIEPSynthesis={vi.fn()}
        onOpenMedicalIntelligence={vi.fn()}
        onOpenStudyTemplates={vi.fn()}
      />
    )

    const launcherShell = container.firstElementChild
    expect(launcherShell?.className).toContain("dark:border-white/10")
    expect(launcherShell?.className).toContain("dark:bg-[#0b1220]")

    const toolsList = screen.getByRole("list", { name: /evidence center tools/i })
    expect(toolsList).toBeTruthy()
    expect(toolsList.querySelectorAll("li")).toHaveLength(4)
    expect(toolsList.className).toContain("grid-cols-2")

    expect(screen.queryByText(/^General$/)).toBeNull()
  })

  it("opens the review surface from the launcher", () => {
    const onOpenIEPSynthesis = vi.fn()

    render(
      <EvidenceHubLandingV3
        onInitiateStudy={vi.fn()}
        onResumeStudy={vi.fn()}
        onOpenEvidenceAgent={vi.fn()}
        onOpenIEPSynthesis={onOpenIEPSynthesis}
        onOpenMedicalIntelligence={vi.fn()}
        onOpenStudyTemplates={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: /IEP synthesis/i }))

    expect(onOpenIEPSynthesis).toHaveBeenCalledTimes(1)
  })

  it("resumes recent work from the compact launcher", () => {
    const onResumeStudy = vi.fn()

    render(
      <EvidenceHubLandingV3
        onInitiateStudy={vi.fn()}
        onResumeStudy={onResumeStudy}
        onOpenEvidenceAgent={vi.fn()}
        onOpenIEPSynthesis={vi.fn()}
        onOpenMedicalIntelligence={vi.fn()}
        onOpenStudyTemplates={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: /mock study/i }))

    expect(onResumeStudy).toHaveBeenCalledWith("study-1")
  })

  it("routes Evidence Agent and Study Templates through explicit launcher actions", () => {
    const onOpenEvidenceAgent = vi.fn()
    const onOpenStudyTemplates = vi.fn()

    render(
      <EvidenceHubLandingV3
        onInitiateStudy={vi.fn()}
        onResumeStudy={vi.fn()}
        onOpenEvidenceAgent={onOpenEvidenceAgent}
        onOpenIEPSynthesis={vi.fn()}
        onOpenMedicalIntelligence={vi.fn()}
        onOpenStudyTemplates={onOpenStudyTemplates}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: /^Evidence Agent$/ }))
    fireEvent.click(screen.getByRole("button", { name: /Study Templates/i }))

    expect(onOpenEvidenceAgent).toHaveBeenCalledTimes(1)
    expect(onOpenStudyTemplates).toHaveBeenCalledTimes(1)
  })
})
