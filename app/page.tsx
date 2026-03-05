"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-context"

export default function RootPage() {
  const router = useRouter()
  const { isOperationsLead, isBusinessUser, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return

    // Default to Command Center (Management) for default/unauthenticated users
    if (isOperationsLead) {
      router.push("/triage-hub")
    } else if (isBusinessUser) {
      router.push("/home")
    } else {
      router.push("/command-center")
    }
  }, [isOperationsLead, isBusinessUser, isLoading, router])

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  )
}
