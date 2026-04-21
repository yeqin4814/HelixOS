"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useAuth } from "@/components/auth-context"
import { useLocalStorageSync } from "@/lib/hooks/use-local-storage-sync"
import { getRequestsAction, updateRequestStatusAction } from "@/lib/actions/access-actions"
import { createIssueFromRequest } from "./issue-factory"

import { AccessRequest, Issue, RequestStatus } from "@/lib/types/marketplace"
export type { AccessRequest, Issue, RequestStatus }

interface MarketplaceContextType {
    approvedAssets: string[]
    requests: AccessRequest[]
    issues: Issue[]
    approveAsset: (assetId: string) => void
    approveRequest: (requestId: string) => void
    rejectRequest: (requestId: string) => void
    escalateRequest: (requestId: string, reason: string) => void
    addRequest: (request: AccessRequest) => void
    isAssetApproved: (assetId: string) => boolean
    isRequestPending: (assetId: string) => boolean
    refreshRequests: () => Promise<void>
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
    const { requests, addRequest, approveRequest, rejectRequest, escalateRequest, isRequestPending, refreshRequests } = useAccessRequests()

    // Derive issues
    const derivedIssues: Issue[] = [
        ...requests
            .map(createIssueFromRequest)
            .filter((i): i is Issue => i !== null),
        ...DEFAULT_ISSUES
    ]

    return (
        <MarketplaceContext.Provider value={{
            approvedAssets,
            requests,
            issues: derivedIssues,
            approveAsset,
            approveRequest,
            rejectRequest,
            escalateRequest,
            addRequest,
            isAssetApproved,
            isRequestPending,
            refreshRequests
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

export { useAssetAccess } from "./asset-access-context"
export { useAccessRequests } from "./access-request-context"

/**
 * Hook to access derived issues from the marketplace.
 */
export function useMarketplaceIssues() {
    const { requests } = useAccessRequests()
    
    return [
        ...requests
            .map(createIssueFromRequest)
            .filter((i): i is Issue => i !== null),
        ...DEFAULT_ISSUES
    ]
}

export function useMarketplace() {
    const context = useContext(MarketplaceContext)
    if (context === undefined) {
        throw new Error("useMarketplace must be used within a MarketplaceProvider")
    }
    return context
}
