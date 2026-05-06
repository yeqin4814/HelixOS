"use client"

import { PersonaGuard } from "@/components/layout/persona-guard"
import { SafetyWorkspace } from "@/components/features/safety/SafetyWorkspace"

export default function SafetyPage() {
  return (
    <PersonaGuard requiredRole="any">
      <SafetyWorkspace />
    </PersonaGuard>
  )
}
