// @vitest-environment jsdom

import React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

const appendMessage = vi.fn()

vi.mock("@copilotkit/react-core", () => ({
  useCopilotChat: () => ({ appendMessage }),
}))

vi.mock("@copilotkit/react-core/v2", () => ({
  useAgent: () => ({
    agent: {
      isRunning: false,
      state: null,
    },
  }),
}))

import { SafetyCommandBar } from "@/components/features/safety/agent/SafetyCommandBar"

describe("SafetyCommandBar", () => {
  beforeEach(() => {
    appendMessage.mockReset()
  })

  it("opens a clarification checkpoint before running an underspecified literature search", () => {
    render(<SafetyCommandBar activeTab="discovery" />)

    fireEvent.click(screen.getByRole("button", { name: /search literature/i }))

    expect(screen.getByText(/clarification checkpoint/i)).toBeTruthy()
    expect(screen.getByText(/what should the agent search first/i)).toBeTruthy()
    expect(appendMessage).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: /latest critical candidates/i }))

    expect(appendMessage).toHaveBeenCalledTimes(1)
    expect(appendMessage.mock.calls[0][0].content).toMatch(/latest critical candidates in the review queue/i)
  })

  it("asks the reviewer to select a signal before draft generation", () => {
    render(<SafetyCommandBar activeTab="review" />)

    fireEvent.click(screen.getByRole("button", { name: /generate assessment/i }))

    expect(screen.getByText(/what signal should this generate assessment run target/i)).toBeTruthy()
    expect(screen.getByText(/select a signal from the queue or evidence rail first/i)).toBeTruthy()
    expect(appendMessage).not.toHaveBeenCalled()
  })

  it("submits directly when the signal scope is already known", () => {
    render(
      <SafetyCommandBar
        activeTab="review"
        signalId="SIG-2426"
        signalLabel="Cortegra / Interstitial Lung Disease"
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /generate assessment/i }))

    expect(screen.queryByText(/clarification checkpoint/i)).toBeNull()
    expect(appendMessage).toHaveBeenCalledTimes(1)
    expect(appendMessage.mock.calls[0][0].content).toMatch(/for Cortegra \/ Interstitial Lung Disease/i)
  })

  it("auto-submits a queued follow-up branch from the workspace", () => {
    const onQueuedCommandHandled = vi.fn()

    render(
      <SafetyCommandBar
        activeTab="reports"
        signalId="SIG-2426"
        signalLabel="Cortegra / Interstitial Lung Disease"
        queuedCommand={{
          id: "branch-1",
          label: "Deepen literature pass",
          prompt:
            "Deepen the literature pass for Cortegra / Interstitial Lung Disease and surface contradictory findings.",
        }}
        onQueuedCommandHandled={onQueuedCommandHandled}
      />,
    )

    expect(appendMessage).toHaveBeenCalledTimes(1)
    expect(appendMessage.mock.calls[0][0].content).toMatch(/deepen the literature pass/i)
    expect(onQueuedCommandHandled).toHaveBeenCalledTimes(1)
  })
})