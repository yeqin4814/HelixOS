// @vitest-environment jsdom

import React from "react"
import { describe, expect, it, beforeEach, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import {
  normalizeSafetyWorkspaceTab,
  useSafetyWorkspaceState,
} from "@/components/features/safety/layout/use-safety-workspace-state"

const mockReplace = vi.fn()
const mockSearchParams = new URLSearchParams()

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => "/safety",
}))

function Harness() {
  const {
    activeTab,
    setActiveTab,
    activeSignalId,
    selectSignal,
    openSignalCase,
    releaseSignal,
    rightPanelMode,
  } = useSafetyWorkspaceState("SIG-2426")

  return (
    <div>
      <p data-testid="active-tab">{activeTab}</p>
      <p data-testid="active-signal">{activeSignalId ?? "none"}</p>
      <p data-testid="panel-mode">{rightPanelMode}</p>
      <button type="button" onClick={() => setActiveTab("discovery")}>
        Switch discovery
      </button>
      <button type="button" onClick={() => setActiveTab("reports")}>
        Switch reports
      </button>
      <button type="button" onClick={() => setActiveTab("review")}>
        Switch review
      </button>
      <button type="button" onClick={() => setActiveTab("review", null)}>
        Switch review without signal
      </button>
      <button type="button" onClick={() => selectSignal("SIG-9090")}>
        Select SIG-9090
      </button>
      <button type="button" onClick={() => selectSignal("SIG-2426")}>
        Select SIG-2426
      </button>
      <button type="button" onClick={() => openSignalCase("SIG-9090", "review")}>
        Open SIG-9090 case
      </button>
      <button type="button" onClick={releaseSignal}>
        Release signal
      </button>
    </div>
  )
}

describe("useSafetyWorkspaceState", () => {
  beforeEach(() => {
    mockReplace.mockReset()
    window.sessionStorage.clear()
    mockSearchParams.delete("tab")
    mockSearchParams.delete("signalId")
  })

  it("defaults to discovery when the URL does not provide a valid tab", () => {
    render(<Harness />)

    expect(screen.getByTestId("active-tab").textContent).toBe("discovery")
    expect(normalizeSafetyWorkspaceTab(null)).toBe("discovery")
    expect(normalizeSafetyWorkspaceTab("unknown")).toBe("discovery")
  })

  it("updates the tab search param and preserves the active signal id", () => {
    render(<Harness />)

    fireEvent.click(screen.getByText("Switch discovery"))

    expect(mockReplace).toHaveBeenCalledWith("/safety?tab=discovery&signalId=SIG-2426", { scroll: false })
    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-2426")
  })

  it("can switch tabs while explicitly clearing the active signal id", () => {
    render(<Harness />)

    fireEvent.click(screen.getByText("Switch review without signal"))

    expect(screen.getByTestId("active-tab").textContent).toBe("review")
    expect(screen.getByTestId("active-signal").textContent).toBe("none")
    expect(mockReplace).toHaveBeenCalledWith("/safety?tab=review", { scroll: false })
  })

  it("reopens at the last selected stage when the URL does not provide a tab", () => {
    const firstRender = render(<Harness />)

    fireEvent.click(screen.getByText("Switch reports"))

    firstRender.unmount()
    render(<Harness />)

    expect(screen.getByTestId("active-tab").textContent).toBe("reports")
  })

  it("treats an explicit deep-linked stage as the new stage to reopen", () => {
    const firstRender = render(<Harness />)
    fireEvent.click(screen.getByText("Switch reports"))
    firstRender.unmount()

    // Legacy ?tab=review now normalizes to discovery (with launcher=review). The
    // workspace state still surfaces the previously stored review tab via the
    // session-storage fallback when the URL is empty.
    mockSearchParams.set("tab", "review")
    const secondRender = render(<Harness />)
    expect(screen.getByTestId("active-tab").textContent).toBe("discovery")

    secondRender.unmount()
    mockSearchParams.delete("tab")
    render(<Harness />)

    // Last successfully written tab was "discovery" (from the legacy redirect),
    // so the no-URL render falls back to discovery.
    expect(screen.getByTestId("active-tab").textContent).toBe("discovery")
  })

  it("uses a deep-linked signal as the active case and keeps it in the URL", () => {
    mockSearchParams.set("signalId", "SIG-9090")
    mockSearchParams.set("tab", "review")

    render(<Harness />)

    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-9090")
    // Legacy ?tab=review URL is migrated to ?tab=discovery&launcher=review.
    expect(screen.getByTestId("active-tab").textContent).toBe("discovery")

    fireEvent.click(screen.getByText("Switch reports"))

    const nextHref = mockReplace.mock.calls.at(-1)?.[0] as string
    expect(nextHref).toContain("tab=reports")
    expect(nextHref).toContain("signalId=SIG-9090")
  })

  it("reopens with the last selected signal as the active case", () => {
    const firstRender = render(<Harness />)

    fireEvent.click(screen.getByText("Select SIG-9090"))

    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-9090")

    firstRender.unmount()
    render(<Harness />)

    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-9090")
  })

  it("reopens a selected case at its own last meaningful stage", () => {
    const firstRender = render(<Harness />)

    fireEvent.click(screen.getByText("Select SIG-9090"))
    fireEvent.click(screen.getByText("Switch reports"))
    fireEvent.click(screen.getByText("Select SIG-2426"))
    fireEvent.click(screen.getByText("Switch review"))

    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-2426")
    expect(mockReplace).toHaveBeenLastCalledWith("/safety?tab=review&signalId=SIG-2426", { scroll: false })

    fireEvent.click(screen.getByText("Open SIG-9090 case"))

    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-9090")
    expect(mockReplace).toHaveBeenLastCalledWith("/safety?tab=reports&signalId=SIG-9090", { scroll: false })

    firstRender.unmount()
    render(<Harness />)

    expect(screen.getByTestId("active-signal").textContent).toBe("SIG-9090")
    expect(screen.getByTestId("active-tab").textContent).toBe("reports")
  })

  it("releases the active signal without resetting the selected tab", () => {
    mockSearchParams.set("tab", "reports")
    mockSearchParams.set("signalId", "SIG-2426")
    render(<Harness />)

    fireEvent.click(screen.getByText("Release signal"))

    expect(screen.getByTestId("active-tab").textContent).toBe("reports")
    expect(screen.getByTestId("active-signal").textContent).toBe("none")
    expect(mockReplace).toHaveBeenCalledWith("/safety?tab=reports", { scroll: false })
  })
})