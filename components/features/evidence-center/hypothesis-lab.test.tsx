import React from "react"
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { render, screen, fireEvent, cleanup } from "@testing-library/react"

vi.mock("framer-motion", () => ({
    motion: new Proxy({}, {
        get: (_, tag: string) => {
            return ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => React.createElement(tag, props, children)
        },
    }),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock("./literature-oracle", () => ({
    LiteratureOracle: () => <div data-testid="literature-oracle">Literature Oracle</div>,
}))

const triggerEvidenceAgentAction = vi.fn()
const emitLightningReward = vi.fn()

vi.mock("@/lib/actions/evidence-actions", () => ({
    triggerEvidenceAgentAction: (...args: unknown[]) => triggerEvidenceAgentAction(...args),
}))

vi.mock("@/packages/core/agents/src/lightning-telemetry", () => ({
    generateTraceId: () => "trace-123",
    emitLightningReward: (...args: unknown[]) => emitLightningReward(...args),
}))

import { HypothesisLab } from "./hypothesis-lab"

describe("HypothesisLab", () => {
    beforeEach(() => {
        vi.useFakeTimers()
        triggerEvidenceAgentAction.mockReset()
        emitLightningReward.mockReset()
        triggerEvidenceAgentAction.mockResolvedValue({ text: "Acknowledged." })
    })

    afterEach(() => {
        cleanup()
        vi.useRealTimers()
    })

    it("returns the fully updated pico, including the final outcome answer, on completion", async () => {
        const onComplete = vi.fn()
        render(<HypothesisLab onComplete={onComplete} />)

        const answers = [
            "Therapeutic goal",
            "Adults with relapsed myeloma",
            "Drug A",
            "Standard of care",
            "PFS at 12 months",
        ]

        for (const answer of answers) {
            fireEvent.change(screen.getByRole("textbox"), { target: { value: answer } })
            fireEvent.click(screen.getByRole("button", { name: /transmit/i }))
            await vi.advanceTimersByTimeAsync(800)
        }

        expect(onComplete).toHaveBeenCalledTimes(1)
        expect(onComplete).toHaveBeenCalledWith({
            population: "Adults with relapsed myeloma",
            intervention: "Drug A",
            comparator: "Standard of care",
            outcome: "PFS at 12 months",
        }, "trace-123")
        expect(emitLightningReward).toHaveBeenCalled()
    })

    it("does not emit duplicate React key warnings while the conversation advances", async () => {
        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {})

        render(<HypothesisLab />)

        const answers = [
            "Therapeutic goal",
            "Adults with relapsed myeloma",
        ]

        for (const answer of answers) {
            fireEvent.change(screen.getByRole("textbox"), { target: { value: answer } })
            fireEvent.click(screen.getByRole("button", { name: /transmit/i }))
            await vi.advanceTimersByTimeAsync(800)
        }

        const duplicateKeyWarnings = consoleErrorSpy.mock.calls.filter(([message]) =>
            String(message).includes("same key")
        )

        expect(duplicateKeyWarnings).toHaveLength(0)

        consoleErrorSpy.mockRestore()
    })
})
