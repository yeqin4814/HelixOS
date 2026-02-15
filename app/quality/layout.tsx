"use client"

import { PageHeader } from "@/components/ui/page-header"
import { Activity } from "lucide-react"
import { QualityNav } from "@/components/domain/quality/quality-nav"

export default function QualityLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col h-full bg-background dark:bg-slate-950 overflow-y-auto no-scrollbar">
            <div className="max-w-7xl mx-auto px-6 pt-4 w-full">
                <PageHeader
                    title="Quality Center"
                    description="Monitor data quality, enforce rules, and orchestrate quality agents."
                    icon={Activity}
                    className="mb-3"
                />

                <QualityNav />
            </div>

            <div className="max-w-7xl mx-auto px-6 py-1 w-full">
                {children}
            </div>
        </div>
    )
}
