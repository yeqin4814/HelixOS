"use client"

import React from "react"
import { PersonaGuard } from "@/components/shell/persona-guard"

export default function PoliciesLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard>
            {children}
        </PersonaGuard>
    )
}
