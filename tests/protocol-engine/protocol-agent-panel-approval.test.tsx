/** @vitest-environment jsdom */
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { ProtocolAgentPanel } from "@/components/features/protocol-engine/protocol-agent-panel"

describe("ProtocolAgentPanel approval scaffold", () => {
  it("renders approval cards for approval intent text", () => {
    render(<ProtocolAgentPanel />)

    fireEvent.change(screen.getByLabelText(/protocol authoring intent/i), {
      target: { value: "approve pending protocol gates" },
    })

    expect(screen.getByTestId("protocol-approval-cards")).toBeTruthy()
    expect(screen.getByText("Queue Summary")).toBeTruthy()
    expect(screen.getByText("Candidate Decision")).toBeTruthy()
  })

  it("dispatches approval action events when action buttons are clicked", () => {
    const onApprovalAction = vi.fn()
    render(<ProtocolAgentPanel onApprovalAction={onApprovalAction} />)

    fireEvent.change(screen.getByLabelText(/protocol authoring intent/i), {
      target: { value: "approve pending protocol gates" },
    })

    fireEvent.click(screen.getByRole("button", { name: /^approve$/i }))
    expect(onApprovalAction).toHaveBeenCalledWith({
      type: "approve",
      query: "approve pending protocol gates",
    })
  })
})
