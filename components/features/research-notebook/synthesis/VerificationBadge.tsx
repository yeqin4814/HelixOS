"use client"

import type { ReactNode } from "react"
import { AlertCircle, Check, HelpCircle } from "lucide-react"

import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface VerificationBadgeProps {
  status: "PENDING" | "VERIFIED" | "DISPUTED" | "OVERRIDE"
  reasoning?: string
  className?: string
}

const variants = {
  PENDING: "outline",
  VERIFIED: "success",
  DISPUTED: "destructive",
  OVERRIDE: "secondary",
} as const

const icons: Record<VerificationBadgeProps["status"], ReactNode> = {
  PENDING: <HelpCircle className="w-3 h-3" />,
  VERIFIED: <Check className="w-3 h-3" />,
  DISPUTED: <AlertCircle className="w-3 h-3" />,
  OVERRIDE: <Check className="w-3 h-3" />,
}

const labels: Record<VerificationBadgeProps["status"], string> = {
  PENDING: "Pending verification",
  VERIFIED: "Verified",
  DISPUTED: "Disputed",
  OVERRIDE: "User override",
}

export function VerificationBadge({ status, reasoning, className }: VerificationBadgeProps) {
  return (
    <div
      data-testid="verification-badge"
      className={cn("group relative inline-flex", className)}
      title={reasoning || labels[status]}
    >
      <Badge variant={variants[status]} className="inline-flex items-center gap-1 font-fira">
        {icons[status]}
        {status}
      </Badge>
      {reasoning ? (
        <div className="pointer-events-none absolute bottom-full left-0 z-10 mb-2 max-w-64 rounded-md border border-border bg-card px-2 py-1 text-[10px] font-medium text-muted-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
          {reasoning}
        </div>
      ) : null}
    </div>
  )
}
