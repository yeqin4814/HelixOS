import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import React from "react"
import { AccessRequestProvider, useAccessRequests } from "./access-request-context"

const { getRequestsActionMock, updateRequestStatusActionMock } = vi.hoisted(() => ({
    getRequestsActionMock: vi.fn(),
    updateRequestStatusActionMock: vi.fn(),
}))

vi.mock("@/lib/actions/access-actions", () => ({
    getRequestsAction: getRequestsActionMock,
    updateRequestStatusAction: updateRequestStatusActionMock,
}))

function wrapper({ children }: { children: React.ReactNode }) {
    return <AccessRequestProvider>{children}</AccessRequestProvider>
}

async function flushMicrotasks() {
    await Promise.resolve()
    await Promise.resolve()
}

describe("AccessRequestProvider", () => {
    beforeEach(() => {
        getRequestsActionMock.mockReset()
        updateRequestStatusActionMock.mockReset()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it("does not refetch when initial response already has requests", async () => {
        getRequestsActionMock.mockResolvedValueOnce([
            {
                id: "REQ-1",
                assetId: "asset-1",
                assetName: "Asset 1",
                requester: "user",
                status: "PENDING",
                reasoning: [],
                timestamp: new Date().toISOString(),
            },
        ])

        renderHook(() => useAccessRequests(), { wrapper })

        await waitFor(() => {
            expect(getRequestsActionMock).toHaveBeenCalledTimes(1)
        })
    })

    it("retries once after empty initial response", async () => {
        vi.useFakeTimers()
        getRequestsActionMock
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([])

        renderHook(() => useAccessRequests(), { wrapper })
        await flushMicrotasks()
        expect(getRequestsActionMock).toHaveBeenCalledTimes(1)

        await vi.advanceTimersByTimeAsync(2000)
        await flushMicrotasks()
        expect(getRequestsActionMock).toHaveBeenCalledTimes(2)
    })

    it("cleans up pending retry timer on unmount", async () => {
        vi.useFakeTimers()
        getRequestsActionMock
            .mockResolvedValueOnce([])
            .mockResolvedValue([])

        const { unmount } = renderHook(() => useAccessRequests(), { wrapper })
        await flushMicrotasks()
        expect(getRequestsActionMock).toHaveBeenCalledTimes(1)

        unmount()
        await vi.advanceTimersByTimeAsync(5000)

        expect(getRequestsActionMock).toHaveBeenCalledTimes(1)
    })
})
