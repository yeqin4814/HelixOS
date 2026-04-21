"use client"

import { createContext, useContext, ReactNode, useMemo } from "react"
import { useAccessRequests } from "@/components/features/marketplace/access-request-context"

interface AssetAccessContextType {
    approvedAssets: string[]
    approveAsset: (assetId: string) => Promise<void>
    isAssetApproved: (assetId: string) => boolean
}

const AssetAccessContext = createContext<AssetAccessContextType | undefined>(undefined)

export function AssetAccessProvider({ children }: { children: ReactNode }) {
    const { requests, approveRequestByAssetId } = useAccessRequests()

    // Derived approved assets from requests source of truth
    const approvedAssets = useMemo(() => {
        return requests
            .filter((r: any) => r.status === "APPROVED")
            .map((r: any) => r.assetId)
    }, [requests])

    const approveAsset = async (assetId: string) => {
        // LSP Fix: Providing feedback if the action cannot be performed
        const requestExists = requests.some((r: any) => r.assetId === assetId)
        if (!requestExists) {
            console.warn(`[AssetAccess] Attempted to approve asset ${assetId} but no request found. This implementation requires an existing request.`)
            return
        }
        await approveRequestByAssetId(assetId)
    }

    const isAssetApproved = (assetId: string) => {
        return approvedAssets.includes(assetId)
    }

    return (
        <AssetAccessContext.Provider value={{
            approvedAssets,
            approveAsset,
            isAssetApproved
        }}>
            {children}
        </AssetAccessContext.Provider>
    )
}

export function useAssetAccess() {
    const context = useContext(AssetAccessContext)
    if (context === undefined) {
        throw new Error("useAssetAccess must be used within an AssetAccessProvider")
    }
    return context
}
