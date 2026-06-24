/** @vitest-environment jsdom */
import React from "react"
import { beforeEach, describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import type { ApprovalActionType } from "@/components/features/protocol-engine/approval/approval-turn"

let __search = new URLSearchParams("tool=editor&protocol=hlx-204-201")
let __shouldFailDecideGate = false
let __actionType: ApprovalActionType = "approve"

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/protocol-engine",
  useSearchParams: () => __search,
}))

vi.mock("@/components/shared/launcher", async () => {
  const React = await import("react")
  return {
    useLauncherRouting: () => ({
      selectedTool: "editor",
      agentActive: true,
      navigate: vi.fn(),
      setSelectedTool: vi.fn(),
    }),
    IntentLauncher: (props: {
      renderAgentPanel: () => React.ReactNode
      renderToolBody: (tool: { id: "editor" }) => React.ReactNode
    }) => (
      <div>
        <section data-testid="agent-panel">{props.renderAgentPanel()}</section>
        <section data-testid="tool-body">{props.renderToolBody({ id: "editor" })}</section>
      </div>
    ),
  }
})

vi.mock("@/components/features/protocol-engine/protocol-agent-panel", () => ({
  ProtocolAgentPanel: (props: {
    onApprovalAction?: (event: { type: ApprovalActionType; query: string }) => void
  }) => (
    <button
      type="button"
      onClick={() =>
        props.onApprovalAction?.({
          type: __actionType,
          query: "approve pending protocol gates",
        })
      }
    >
      Trigger Approval Action
    </button>
  ),
}))

vi.mock("@/components/features/protocol-engine/editor/protocol-editor", async () => {
  const React = await import("react")
  return {
    ProtocolEditor: (props: {
      service?: { load: () => Promise<{ openGate: { id: string } | null }> }
      refreshKey?: number
    }) => {
      const [gateId, setGateId] = React.useState<string>("loading")
      React.useEffect(() => {
        let active = true
        async function load() {
          const snapshot = await props.service?.load()
          if (active) setGateId(snapshot?.openGate?.id ?? "none")
        }
        void load()
        return () => {
          active = false
        }
      }, [props.service, props.refreshKey])

      return <div data-testid="mock-protocol-editor">Gate: {gateId}</div>
    },
  }
})

vi.mock("@/components/features/protocol-engine/editor/mock-editor-service", () => ({
  createMockProtocolEditorService: () => {
    let openGate: { id: string } | null = { id: "gate-stat-1" }
    return {
      load: async () => ({ openGate }),
      decideGate: async () => {
        if (__shouldFailDecideGate) {
          throw new Error("decideGate failed")
        }
        openGate = null
        return { openGate }
      },
    }
  },
}))

vi.mock("@/components/features/protocol-engine/fleet/program-fleet", () => ({
  ProgramFleet: () => <div>MOCK_PROGRAM_FLEET</div>,
}))
vi.mock("@/components/features/protocol-engine/focus/focus-chip", () => ({
  FocusChip: () => <div>MOCK_FOCUS_CHIP</div>,
}))
vi.mock("@/components/features/protocol-engine/focus/use-focus", () => ({
  useFocus: () => ({
    focus: null,
    toggleTherapeuticArea: vi.fn(),
    toggleProgram: vi.fn(),
    clear: vi.fn(),
  }),
}))
vi.mock("@/components/features/protocol-engine/quick-start/use-quick-start", () => ({
  useQuickStart: () => ({ snapshot: null }),
}))
vi.mock("@/components/features/protocol-engine/fleet/active-protocol-header", () => ({
  ActiveProtocolHeader: () => <div>MOCK_ACTIVE_PROTOCOL_HEADER</div>,
  NoProtocolSelected: () => <div>MOCK_NO_PROTOCOL_SELECTED</div>,
}))
vi.mock("@/components/features/protocol-engine/mission/mission-control", () => ({
  MissionControl: () => <div>MOCK_MISSION_CONTROL</div>,
}))
vi.mock("@/components/features/protocol-engine/evidence/evidence-intake", () => ({
  EvidenceIntake: () => <div>MOCK_EVIDENCE_INTAKE</div>,
}))
vi.mock("@/components/features/protocol-engine/version-control/version-control", () => ({
  VersionControl: () => <div>MOCK_VERSION_CONTROL</div>,
}))
vi.mock("@/lib/launcher/local-classifier", () => ({
  classifyProtocolEngineIntent: () => null,
}))
vi.mock("@/lib/launcher/use-rotating-prompts", () => ({
  useRotatingPrompts: () => ({ visiblePrompt: "", activePrompt: null }),
}))
vi.mock("@/lib/launcher/prompt-builders", () => ({
  buildProtocolEnginePrompts: () => [],
}))

import { ProtocolLauncher } from "@/app/protocol-engine/page"

describe("Protocol Launcher approval-action bridge", () => {
  beforeEach(() => {
    __search = new URLSearchParams("tool=editor&protocol=hlx-204-201")
    __shouldFailDecideGate = false
    __actionType = "approve"
  })

  it("routes approval action into gate decision and refreshes editor snapshot", async () => {
    render(<ProtocolLauncher />)

    await waitFor(() => {
      expect(screen.getByText("Gate: gate-stat-1")).toBeTruthy()
    })

    fireEvent.click(screen.getByRole("button", { name: "Trigger Approval Action" }))

    await waitFor(() => {
      expect(screen.getByText("Gate: none")).toBeTruthy()
    })
  })

  it("shows an error and keeps gate state when approval action fails", async () => {
    __shouldFailDecideGate = true

    render(<ProtocolLauncher />)

    await waitFor(() => {
      expect(screen.getByText("Gate: gate-stat-1")).toBeTruthy()
    })

    fireEvent.click(screen.getByRole("button", { name: "Trigger Approval Action" }))

    await waitFor(() => {
      expect(
        screen.getByText("Approval action failed. Please retry."),
      ).toBeTruthy()
    })

    expect(screen.getByText("Gate: gate-stat-1")).toBeTruthy()
  })

  it("shows not-wired error and keeps gate state when action has no gate mapping", async () => {
    __actionType = "route-compliance"

    render(<ProtocolLauncher />)

    await waitFor(() => {
      expect(screen.getByText("Gate: gate-stat-1")).toBeTruthy()
    })

    fireEvent.click(screen.getByRole("button", { name: "Trigger Approval Action" }))

    await waitFor(() => {
      expect(
        screen.getByText(
          "This action is not wired to deterministic gate operations yet.",
        ),
      ).toBeTruthy()
    })

    expect(screen.getByText("Gate: gate-stat-1")).toBeTruthy()
  })
})
