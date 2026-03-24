"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { getRequestsAction, updateRequestStatusAction } from "@/lib/actions/access-actions"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import type { AccessRequest, RequestStatus } from "@/lib/types/marketplace"

interface AccessRequestContextType {
    requests: AccessRequest[]
    addRequest: (request: AccessRequest) => void
    approveRequestByAssetId: (assetId: string) => Promise<void>
    approveRequest: (requestId: string) => Promise<void>
    rejectRequest: (requestId: string) => Promise<void>
    escalateRequest: (requestId: string, reason: string) => Promise<void>
    isRequestPending: (assetId: string) => boolean
    isLoading: boolean
    refreshRequests: () => Promise<void>
}

const AccessRequestContext = createContext<AccessRequestContextType | undefined>(undefined)
const EMPTY_RETRY_DELAY_MS = 2000
const ERROR_RETRY_DELAYS_MS = [1000, 2000, 4000]

export function AccessRequestProvider({ children }: { children: ReactNode }) {
    const [requests, setRequests] = useState<AccessRequest[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        let isMounted = true
        let retryTimer: ReturnType<typeof setTimeout> | null = null

        const scheduleRetry = (delayMs: number, run: () => Promise<void>) => {
            retryTimer = setTimeout(() => {
                void run()
            }, delayMs)
        }

        const fetchRequests = async (errorRetryCount = 0) => {
            if (!isMounted) return
            try {
                const dbRequests = await getRequestsAction()
                if (!isMounted) return

                setRequests(dbRequests)
                setIsLoading(false)

                if (dbRequests.length === 0) {
                    console.log("[AccessRequestProvider] Initial fetch empty, retrying in 2s...")
                    scheduleRetry(EMPTY_RETRY_DELAY_MS, async () => {
                        if (!isMounted) return
                        try {
                            const retryRequests = await getRequestsAction()
                            if (isMounted) setRequests(retryRequests)
                        } catch (emptyRetryError) {
                            console.warn("[AccessRequestProvider] Empty-state retry failed:", emptyRetryError)
                        }
                    })
                }
            } catch (err) {
                console.warn(`[AccessRequestProvider] Fetch attempt ${errorRetryCount + 1} failed:`, err)
                if (errorRetryCount < ERROR_RETRY_DELAYS_MS.length && isMounted) {
                    const delay = ERROR_RETRY_DELAYS_MS[errorRetryCount]
                    scheduleRetry(delay, () => fetchRequests(errorRetryCount + 1))
                } else if (isMounted) {
                    console.error("Failed to load requests from DB after retries:", err)
                    setIsLoading(false)
                }
            }
        }

        void fetchRequests()
        return () => {
            isMounted = false
            if (retryTimer) clearTimeout(retryTimer)
        }
    }, [])

    const refreshRequests = async () => {
        setIsLoading(true)
        try {
            const dbRequests = await getRequestsAction()
            setRequests(dbRequests)
        } catch (err) {
            console.error("Failed to refresh requests:", err)
        } finally {
            setIsLoading(false)
        }
    }

    const addRequest = (request: AccessRequest) => {
        setRequests(prev => [request, ...prev])
    }

    const approveRequestByAssetId = async (assetId: string) => {
        const requestIdsToApprove = requests
            .filter(r => r.assetId === assetId && r.status !== "APPROVED")
            .map(r => r.id)

        setRequests(prev => prev.map(req =>
            req.assetId === assetId && req.status !== "APPROVED"
                ? { ...req, status: "APPROVED" as RequestStatus }
                : req
        ))

        if (requestIdsToApprove.length > 0) {
            await Promise.all(
                requestIdsToApprove.map((requestId) =>
                    updateRequestStatusAction(requestId, "APPROVED")
                )
            )
        }
    }

    const approveRequest = async (requestId: string) => {
        setRequests(prev => prev.map(req =>
            req.id === requestId
                ? { ...req, status: "APPROVED" as RequestStatus }
                : req
        ))
        await updateRequestStatusAction(requestId, "APPROVED")
    }

    const rejectRequest = async (requestId: string) => {
        const issueId = `INC-${Math.floor(Math.random() * 1000)}`
        setRequests(prev => prev.map(req =>
            req.id === requestId
                ? { ...req, status: "REJECTED" as RequestStatus, issueId }
                : req
        ))
        await updateRequestStatusAction(requestId, "REJECTED", undefined, issueId)
    }

    const escalateRequest = async (requestId: string, reason: string) => {
        const issueId = `INC-${Math.floor(Math.random() * 1000)}`
        setRequests(prev => prev.map(req =>
            req.id === requestId
                ? { ...req, status: "ESCALATED" as RequestStatus, issueId }
                : req
        ))
        // Phase 3: Route via the Semantic Action Framework instead of raw DB calls
        await dispatchSemanticAction('EscalateAccessRequest', { requestId, reason, issueId });
    }

    const isRequestPending = (assetId: string) => {
        return requests.some(r => r.assetId === assetId && (r.status === "PENDING" || r.status === "ESCALATED"))
    }

    return (
        <AccessRequestContext.Provider value={{
            requests,
            addRequest,
            approveRequestByAssetId,
            approveRequest,
            rejectRequest,
            escalateRequest,
            isRequestPending,
            isLoading,
            refreshRequests
        }}>
            {children}
        </AccessRequestContext.Provider>
    )
}

export function useAccessRequests() {
    const context = useContext(AccessRequestContext)
    if (context === undefined) {
        throw new Error("useAccessRequests must be used within an AccessRequestProvider")
    }
    return context
}
