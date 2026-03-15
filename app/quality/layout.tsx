"use client"

import { PageHeader } from "@/components/ui/page-header"
import { Activity } from "lucide-react"
import { QualityNav } from "@/components/domain/quality/quality-nav"
import { PersonaGuard } from "@/components/shell/persona-guard"

export default function QualityLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col w-full">
                <div className="px-6 pt-4 w-full">
                    <PageHeader
                        title="Quality"
                        secondaryTitle="Center"
                        description="Consistency across organizational datasets."
                        badge="SLA: 99.9%"
                        badgeVariant="emerald"
                        icon={Activity}
                        className="mb-3"
                    />

                    <QualityNav />
                </div>

                <div className="px-6 py-1 w-full pb-20">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
