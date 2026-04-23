/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import LineagePage from "@/app/quality/lineage/page"

// Mock the components to verify they are being imported/rendered
vi.mock("@/components/features/kpi-card", () => ({
  KPICard: () => <div data-testid="kpi-card">KPI Card</div>
}))

vi.mock("@/components/atomic/page-header", () => ({
  PageHeader: ({ children, title }: any) => (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  )
}))

describe("LineagePage", () => {
  it("renders the Lineage page with critical components", async () => {
    render(<LineagePage />)

    // Verify Page Header
    expect(await screen.findByText("Lineage")).toBeTruthy()

    // Verify ImpactRadar (by text found in the component)
    expect(await screen.findByText("Cross-Domain Blast Radius")).toBeTruthy()

    // Verify LineageDAG (by text found in the component)
    expect(await screen.findByText("Lineage DAG")).toBeTruthy()
  })
})
