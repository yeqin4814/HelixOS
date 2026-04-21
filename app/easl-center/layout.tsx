"use client"

import { PersonaGuard } from "@/components/layout/persona-guard"
import { PageHeader } from "@/components/atomic/page-header"
import { Layers } from "lucide-react"

export default function EASLCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex flex-col w-full h-full">
                <div className="px-6 pt-4 w-full relative z-20">
                    <PageHeader
                        title="EASL"
                        secondaryTitle="Center"
                        description="Enterprise Agentic Semantic Layer / Advanced blueprinting and metadata orchestration for unified clinical foundations."
                        badge="Semantic Fabric"
                        badgeVariant="violet"
                        icon={Layers}
                        className="mb-4"
                    />
                </div>
                <div className="px-6 py-1 w-full animate-in fade-in duration-500 pb-20 flex-1">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
