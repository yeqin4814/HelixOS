"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-context"

export default function RootPage() {
  const router = useRouter()
  const { isOperationsLead, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return

    if (isOperationsLead) {
      router.push("/triage-hub")
    } else {
      router.push("/command-center")
    }
  }, [isOperationsLead, isLoading, router])

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  )
}
