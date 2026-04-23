/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import { GovernanceLayerContent } from "@/components/features/evidence-center/components/governance-reporting-layer"
import "@testing-library/jest-dom"

describe("GovernanceLayerContent", () => {
    it("renders regulatory view by default", () => {
        render(<GovernanceLayerContent />)
        expect(screen.getByText(/Phase 4: Regulatory Governance & Clean Room/i)).toBeInTheDocument()
    })

    it("renders agile research track for exploratory grade", () => {
        render(<GovernanceLayerContent grade="exploratory" />)
        expect(screen.getByText(/Agile Research Track/i)).toBeInTheDocument()
    })

    it("renders regulatory view for regulatory grade", () => {
        render(<GovernanceLayerContent grade="regulatory" />)
        expect(screen.getByText(/Phase 4: Regulatory Governance & Clean Room/i)).toBeInTheDocument()
    })
})
