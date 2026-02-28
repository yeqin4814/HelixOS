"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { getRequestsAction, updateRequestStatusAction } from "@/lib/actions/access-actions"
import type { AccessRequest, RequestStatus } from "./marketplace-context"

interface AccessRequestContextType {
    requests: AccessRequest[]
    addRequest: (request: AccessRequest) => void
    approveRequestByAssetId: (assetId: string) => Promise<void>
    rejectRequest: (requestId: string) => Promise<void>
    escalateRequest: (requestId: string, reason: string) => Promise<void>
    isRequestPending: (assetId: string) => boolean
    isLoading: boolean
    refreshRequests: () => Promise<void>
}

const AccessRequestContext = createContext<AccessRequestContextType | undefined>(undefined)

export function AccessRequestProvider({ children }: { children: ReactNode }) {
    const [requests, setRequests] = useState<AccessRequest[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        let isMounted = true
        const fetchRequests = async (retryCount = 0) => {
            try {
                const dbRequests = await getRequestsAction()
                if (isMounted) {
                    setRequests(dbRequests)
                    setIsLoading(false)
                }
            } catch (err) {
                console.warn(`[AccessRequestProvider] Fetch attempt ${retryCount + 1} failed:`, err)
                if (retryCount < 3 && isMounted) {
                    const delay = Math.pow(2, retryCount) * 1000
                    setTimeout(() => fetchRequests(retryCount + 1), delay)
                } else if (isMounted) {
                    console.error("Failed to load requests from DB after retries:", err)
                    setIsLoading(false)
                }
            }
        }
        const refreshIfEmpty = async () => {
            const currentRequests = await getRequestsAction();
            if (currentRequests.length === 0 && isMounted) {
                console.log("[AccessRequestProvider] Initial fetch empty, retrying in 2s...");
                setTimeout(async () => {
                    const retryRequests = await getRequestsAction();
                    if (isMounted) setRequests(retryRequests);
                }, 2000);
            }
        };

        fetchRequests().then(() => refreshIfEmpty());
        return () => { isMounted = false }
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
        const finalRequest = { ...request }
        const statusUpper = request.status?.toUpperCase()

        if (statusUpper === "ESCALATED" || statusUpper === "REJECTED") {
            const issueId = request.issueId || `INC-${Math.floor(Math.random() * 1000)}`
            finalRequest.issueId = issueId
        }

        setRequests(prev => [finalRequest, ...prev])
    }

    const approveRequestByAssetId = async (assetId: string) => {
        setRequests(prev => prev.map(req =>
            req.assetId === assetId && req.status !== "APPROVED"
                ? { ...req, status: "APPROVED" as RequestStatus }
                : req
        ))

        const request = requests.find(r => r.assetId === assetId && r.status !== "APPROVED")
        if (request) {
            await updateRequestStatusAction(request.id, "APPROVED")
        }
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
        await updateRequestStatusAction(requestId, "ESCALATED", undefined, issueId)
    }

    const isRequestPending = (assetId: string) => {
        return requests.some(r => r.assetId === assetId && (r.status === "PENDING" || r.status === "ESCALATED"))
    }

    return (
        <AccessRequestContext.Provider value={{
            requests,
            addRequest,
            approveRequestByAssetId,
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
