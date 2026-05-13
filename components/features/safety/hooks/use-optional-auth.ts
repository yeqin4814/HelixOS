"use client"

import { useAuth } from "@/components/auth-context"

export function useOptionalAuth() {
  try {
    return useAuth()
  } catch {
    return { isPVScientist: false, user: null, role: "admin" as const }
  }
}
