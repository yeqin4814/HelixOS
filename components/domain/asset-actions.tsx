"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Key } from "lucide-react"
import { useAuth } from "@/components/auth-context"

const AccessRequestModal = dynamic(() => import("@/components/domain/access-request-modal").then(mod => mod.AccessRequestModal), {
    ssr: false,
    loading: () => null
})

export function AssetActions({ assetTitle }: { assetTitle: string }) {
    const { isBusinessUser } = useAuth()
    const [isRequestOpen, setIsRequestOpen] = useState(false)

    if (!isBusinessUser) return null

    return (
        <>
            <div onClick={(e) => e.stopPropagation()} className="ml-auto">
                <button
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-7 px-3 text-xs gap-1.5 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 shadow-none z-50 relative"
                    onClick={(e) => {
                        e.stopPropagation()
                        e.preventDefault()
                        console.log("Button Clicked!")
                        setIsRequestOpen(true)
                    }}
                >
                    <Key className="h-3.5 w-3.5" />
                    Request Access
                </button>
            </div>

            <AccessRequestModal
                isOpen={isRequestOpen}
                onClose={() => setIsRequestOpen(false)}
                assetTitle={assetTitle}
            />
        </>
    )
}
