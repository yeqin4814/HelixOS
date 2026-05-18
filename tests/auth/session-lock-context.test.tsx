// @vitest-environment jsdom

import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"

vi.mock("@/components/features/landing/landing-page", () => ({
  LandingPage: () => <div>Landing page</div>,
}))

vi.mock("@/components/auth/lock-screen", () => ({
  LockScreen: () => null,
}))

import { SessionLockProvider, shouldBypassSessionLock } from "@/components/auth/session-lock-context"

describe("SessionLockProvider", () => {
  afterEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.history.replaceState({}, "", "/")
  })

  it("bypasses the landing lock for direct workspace routes in development", () => {
    expect(shouldBypassSessionLock("/safety", "development")).toBe(true)
    expect(shouldBypassSessionLock("/landing", "development")).toBe(false)
    expect(shouldBypassSessionLock("/access_request", "development")).toBe(false)
    expect(shouldBypassSessionLock("/safety", "test")).toBe(false)
  })

  it("keeps the landing lock on the root route while the session is locked", async () => {
    window.history.replaceState({}, "", "/")

    render(
      <SessionLockProvider>
        <div>Workspace content</div>
      </SessionLockProvider>,
    )

    await waitFor(() => {
      expect(screen.getByText("Landing page")).toBeTruthy()
    })
    expect(screen.queryByText("Workspace content")).toBeNull()
  })
})