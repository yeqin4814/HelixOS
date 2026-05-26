"use client"

import { PersonaGuard } from "@/components/layout/persona-guard"

export default function EASLCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex flex-col w-full h-full">
                <div className="px-6 pt-6 w-full animate-in fade-in duration-500 pb-20 flex-1">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
