"use client"

import { PersonaGuard } from "@/components/layout/persona-guard"

export default function ProtocolEngineLayout({ children }: { children: React.ReactNode }) {
    return <PersonaGuard requiredRole="any">{children}</PersonaGuard>
}
