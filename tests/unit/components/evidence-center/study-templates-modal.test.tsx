// @vitest-environment jsdom
import React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { StudyTemplatesModal } from "@/components/features/evidence-center/StudyTemplatesModal"

vi.mock("@/components/atomic/dialog", () => ({
  Dialog: ({ children, open }: any) => (open ? <div>{children}</div> : null),
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <div>{children}</div>,
  DialogDescription: ({ children }: any) => <div>{children}</div>,
}))

describe("StudyTemplatesModal", () => {
  it("reuses the toolkit template library instead of a duplicate custom catalog", () => {
    render(<StudyTemplatesModal isOpen={true} onClose={vi.fn()} />)

    expect(screen.getByRole("heading", { name: /ICH E9 Compliant SAP/i })).toBeTruthy()
    expect(screen.getByRole("heading", { name: /Target Trial Emulation/i })).toBeTruthy()
    expect(screen.getByRole("heading", { name: /DARWIN EU/i })).toBeTruthy()
    expect(screen.queryByText(/IEP Synthesis Memo/i)).toBeNull()
  })
})
