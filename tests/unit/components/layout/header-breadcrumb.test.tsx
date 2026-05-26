// @vitest-environment jsdom
import React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Header } from "@/components/layout/header"
import { SidebarProvider } from "@/components/layout/sidebar-context"

const mockUsePathname = vi.fn()

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}))

vi.mock("@helix/auth", () => ({
  useAuth: () => ({
    isAdmin: false,
    isOperationsLead: false,
    isCDO: false,
    isScientist: false,
    isMedTechUser: false,
    isPVScientist: false,
    setRole: vi.fn(),
    user: { email: "user@helix.os" },
    logout: vi.fn(),
    isLoading: false,
  }),
}))

vi.mock("@/components/layout/theme-toggle", () => ({
  ThemeToggle: () => <div>Theme Toggle</div>,
}))

vi.mock("@/components/layout/persona-switcher", () => ({
  PersonaSwitcher: () => <button data-testid="role-switcher-trigger">Persona</button>,
}))

describe("Header breadcrumbs", () => {
  it("appends Evidence Center on evidence-center routes", () => {
    mockUsePathname.mockReturnValue("/evidence-center")

    render(
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    )

    expect(screen.getByText("Helix")).toBeTruthy()
    expect(screen.getByText("Workspace")).toBeTruthy()
    expect(screen.getByText("Evidence Center")).toBeTruthy()
  })

  it("shows Protocol Engine for protocol-engine routes", () => {
    mockUsePathname.mockReturnValue("/protocol-engine/canvas")

    render(
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    )

    expect(screen.getByText("Workspace")).toBeTruthy()
    expect(screen.getByText("Protocol Engine")).toBeTruthy()
  })

  it("shows Quality Center for quality routes", () => {
    mockUsePathname.mockReturnValue("/quality/lineage")

    render(
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    )

    expect(screen.getByText("Workspace")).toBeTruthy()
    expect(screen.getByText("Quality Center")).toBeTruthy()
  })

  it("shows EASL Center for easl-center routes", () => {
    mockUsePathname.mockReturnValue("/easl-center")

    render(
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    )

    expect(screen.getByText("Workspace")).toBeTruthy()
    expect(screen.getByText("EASL Center")).toBeTruthy()
  })

  it("shows Governance for command-center routes under Discover", () => {
    mockUsePathname.mockReturnValue("/command-center/scorecard")

    render(
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    )

    expect(screen.getByText("Discover")).toBeTruthy()
    expect(screen.getByText("Governance")).toBeTruthy()
  })

  it("shows Insights Center for insights routes", () => {
    mockUsePathname.mockReturnValue("/insights")

    render(
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    )

    expect(screen.getByText("Workspace")).toBeTruthy()
    expect(screen.getByText("Insights Center")).toBeTruthy()
  })
})