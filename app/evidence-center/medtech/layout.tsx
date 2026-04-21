"use client"

import { MissionsProvider } from "@/components/features/medtech/dashboard/missions-context"
import { PersonaGuard } from "@/components/layout/persona-guard"

export default function MedTechEvidenceLayout({ children }: { children: React.ReactNode }) {
    return (
        <PersonaGuard requiredRole="medtech_user">
            <MissionsProvider>
                <div className="flex flex-col h-full bg-slate-950/20">
                    <div className="flex-1 overflow-auto">
                        {children}
                    </div>
                </div>
            </MissionsProvider>
        </PersonaGuard>
    )
}
