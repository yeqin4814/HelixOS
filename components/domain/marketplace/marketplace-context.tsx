"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useAuth } from "@/components/auth-context"
import { useLocalStorageSync } from "@/lib/hooks/use-local-storage-sync"
import { getRequestsAction, updateRequestStatusAction } from "@/lib/actions/access-actions"

export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "ESCALATED"

export interface AccessRequest {
    id: string
    assetId: string
    assetName: string
    requester: string
    status: RequestStatus
    reasoning: string[]
    justification?: string // User's original input
    timestamp: string
    sla?: string
    issueId?: string
    approvedDuration?: string
}

export interface Issue {
    id: string
    title: string
    sev: "Sev1" | "Sev2" | "Sev3"
    status: "Active" | "Investigating" | "Open" | "Resolved"
    time: string
    domain: string
    impact: "High" | "Medium" | "Low"
    sourceRequestId?: string
}

interface MarketplaceContextType {
    approvedAssets: string[]
    requests: AccessRequest[]
    issues: Issue[]
    approveAsset: (assetId: string) => void
    rejectRequest: (requestId: string) => void
    escalateRequest: (requestId: string, reason: string) => void
    addRequest: (request: AccessRequest) => void
    isAssetApproved: (assetId: string) => boolean
    isRequestPending: (assetId: string) => boolean
    userRole: "Business User" | "Management"
    setUserRole: (role: "Business User" | "Management") => void
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined)

import { AssetAccessProvider, useAssetAccess } from "./asset-access-context"
import { AccessRequestProvider, useAccessRequests } from "./access-request-context"

const DEFAULT_ISSUES: Issue[] = [
    { id: "INC-901", title: "PHI Leak in Commercial Dataset", sev: "Sev1", status: "Active", time: "12m ago", domain: "Commercial", impact: "High" },
    { id: "INC-242", title: "Null Patient ID in Clinical Feed", sev: "Sev2", status: "Investigating", time: "45m ago", domain: "Clinical", impact: "Medium" },
    { id: "INC-118", title: "Schema Mismatch: R&D Lab 4", sev: "Sev3", status: "Open", time: "2h ago", domain: "R&D", impact: "Low" },
]

/**
 * Internal Marketplace Facade to avoid breaking existing consumers
 */
function MarketplaceFacade({ children }: { children: ReactNode }) {
    const { approvedAssets, approveAsset, isAssetApproved } = useAssetAccess()
    const { requests, addRequest, rejectRequest, escalateRequest, isRequestPending } = useAccessRequests()

    // Role logic (Keep for now, consider moving to AuthContext later if it's truly global)
    const { isAdmin, role: authRole } = useAuth()
    const [userRole, setUserRole] = useState<"Business User" | "Management">(isAdmin ? "Management" : "Business User")

    useEffect(() => {
        setUserRole(isAdmin ? "Management" : "Business User")
    }, [isAdmin, authRole])

    // Derive issues
    const derivedIssues: Issue[] = [
        ...requests
            .filter(r => r.issueId)
            .map(r => ({
                id: r.issueId!,
                title: r.status === "ESCALATED" ? `Escalated Access: ${r.assetName}` : `Rejected Access: ${r.assetName}`,
                sev: (r.status === "ESCALATED" ? "Sev2" : "Sev3") as "Sev2" | "Sev3",
                status: "Open" as "Active" | "Investigating" | "Open" | "Resolved",
                time: "Just now",
                domain: "Data Access",
                impact: (r.status === "ESCALATED" ? "Medium" : "Low") as "High" | "Medium" | "Low",
                sourceRequestId: r.id
            })),
        ...DEFAULT_ISSUES
    ]

    return (
        <MarketplaceContext.Provider value={{
            approvedAssets,
            requests,
            issues: derivedIssues,
            approveAsset,
            rejectRequest,
            escalateRequest,
            addRequest,
            isAssetApproved,
            isRequestPending,
            userRole,
            setUserRole
        }}>
            {children}
        </MarketplaceContext.Provider>
    )
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
    return (
        <AccessRequestProvider>
            <AssetAccessProvider>
                <MarketplaceFacade>
                    {children}
                </MarketplaceFacade>
            </AssetAccessProvider>
        </AccessRequestProvider>
    )
}

export function useMarketplace() {
    const context = useContext(MarketplaceContext)
    if (context === undefined) {
        throw new Error("useMarketplace must be used within a MarketplaceProvider")
    }
    return context
}
