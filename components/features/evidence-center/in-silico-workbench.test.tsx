import React from "react"
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"

vi.mock("framer-motion", () => ({
    motion: new Proxy({}, {
        get: (_, tag: string) => {
            return ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => React.createElement(tag, props, children)
        },
    }),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

const emitLightningReward = vi.fn()

vi.mock("@/packages/core/agents/src/lightning-telemetry", () => ({
    emitLightningReward: (...args: unknown[]) => emitLightningReward(...args),
}))

import { InSilicoWorkbench } from "./in-silico-workbench"

describe("InSilicoWorkbench", () => {
    beforeEach(() => {
        vi.useFakeTimers()
        emitLightningReward.mockReset()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it("clears the active simulation interval when unmounted mid-run", () => {
        const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval")
        const { unmount } = render(
            <InSilicoWorkbench
                pico={{ population: "Adults with relapsed myeloma" }}
                traceId="trace-123"
            />
        )

        fireEvent.click(screen.getByRole("button", { name: /initialize simulation/i }))
        unmount()

        expect(clearIntervalSpy).toHaveBeenCalled()

        clearIntervalSpy.mockRestore()
    })
})
