"use client"

import { QualityNav } from "@/components/features/quality/quality-nav"
import { PersonaGuard } from "@/components/layout/persona-guard"

export default function QualityLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="any">
            <div className="flex flex-col w-full">
                <div className="px-6 pt-4 w-full">
                    <QualityNav />
                </div>

                <div className="px-6 pt-4 pb-20 w-full">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
