/** @vitest-environment jsdom */

import React from "react"
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest"
import { render, screen } from "@testing-library/react"
import "@testing-library/jest-dom"
import { SafetyDashboard } from "@/components/features/governance/safety-dashboard"

vi.mock("@/components/atomic/page-header", () => ({
    PageHeader: ({ children, title, secondaryTitle }: { children?: React.ReactNode; title: string; secondaryTitle: string }) => (
        <div>
            <h1>{title}</h1>
            <h2>{secondaryTitle}</h2>
            {children}
        </div>
    ),
}))

vi.mock("@/components/atomic/inline-status", () => ({
    InlineStatus: () => <div data-testid="inline-status" />,
}))

vi.mock("@/lib/hooks/use-feedback", () => ({
    useFeedback: () => ({
        feedback: {},
        setLoading: vi.fn(),
        setSuccess: vi.fn(),
        setError: vi.fn(),
        reset: vi.fn(),
    }),
}))

vi.mock("framer-motion", () => ({
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    motion: {
        div: ({ children, ...props }: { children: React.ReactNode }) => <div {...props}>{children}</div>,
    },
}))

describe("SafetyDashboard", () => {
    beforeEach(() => {
        vi.spyOn(console, "error").mockImplementation(() => {})
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                json: async () => ({ success: false, message: "Failed to fetch" }),
            })
        )
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it("renders without crashing when the audit trail action rejects", async () => {
        render(<SafetyDashboard />)

        expect(screen.getByRole("heading", { name: "Helix" })).toBeInTheDocument()
        expect(screen.getByRole("heading", { name: "Shield" })).toBeInTheDocument()
        expect(screen.getByText(/Real-time Audit Trail/i)).toBeInTheDocument()
    })
})
