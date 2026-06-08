"use client"

import React from "react"

import { PersonaGuard } from "@/components/layout/persona-guard"

export default function CommandCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="admin">
            <div className="px-6 pt-4 w-full animate-in fade-in duration-500 pb-20">
                    {children}
            </div>
        </PersonaGuard>
    )
}
