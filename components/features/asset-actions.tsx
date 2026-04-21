"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/atomic/button"
import { Key, Clock } from "lucide-react"
import { useAuth } from "@/components/auth-context"

import { useRouter } from "next/navigation"
import { useAssetAccess, useAccessRequests } from "@/components/features/marketplace/marketplace-context"
import { ExternalLink } from "lucide-react"

const AccessRequestWizard = dynamic(() => import("@/components/features/access-request/access-request-wizard").then(mod => mod.AccessRequestWizard), {
    ssr: false,
    loading: () => null
})

export function AssetActions({ assetId, assetTitle }: { assetId: string, assetTitle: string }) {
    const { isBusinessUser } = useAuth()
    const { isAssetApproved } = useAssetAccess()
    const { requests } = useAccessRequests()
    const [isRequestOpen, setIsRequestOpen] = useState(false)
    const router = useRouter()

    if (!isBusinessUser) return null

    const isApproved = isAssetApproved(assetId)
    // Check for pending request
    const isPending = (requests || []).some(r => r.assetId === assetId && r.status !== "REJECTED" && r.status !== "APPROVED")

    return (
        <>
            <div onClick={(e) => e.stopPropagation()}>
                {isApproved ? (
                    <button
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-7 px-3 text-xs gap-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 shadow-none z-50 relative"
                        onClick={(e) => {
                            e.stopPropagation()
                            e.preventDefault()
                            router.push(`/marketplace/datasets/${assetId}`)
                        }}
                    >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Asset
                    </button>
                ) : isPending ? (
                    <button
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-7 px-3 text-xs gap-1.5 bg-amber-50 text-amber-600 border border-amber-200 shadow-none z-50 relative cursor-default"
                        onClick={(e) => {
                            e.stopPropagation()
                            e.preventDefault()
                        }}
                    >
                        <Clock className="h-3.5 w-3.5" />
                        Requested
                    </button>
                ) : (
                    <button
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-7 px-3 text-xs gap-1.5 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 shadow-none z-50 relative"
                        onClick={(e) => {
                            e.stopPropagation()
                            e.preventDefault()
                            setIsRequestOpen(true)
                        }}
                    >
                        <Key className="h-3.5 w-3.5" />
                        Request Access
                    </button>
                )}
            </div>

            <AccessRequestWizard
                isOpen={isRequestOpen}
                onClose={() => setIsRequestOpen(false)}
                assetTitle={assetTitle}
                assetId={assetId}
            />
        </>
    )
}
