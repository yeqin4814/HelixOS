"use client"

import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface CitationBadgeProps {
  id: string
  onOpen?: (findingId: string) => void
  className?: string
}

export function CitationBadge({ id, onOpen, className }: CitationBadgeProps) {
  return (
    <Badge
      asChild
      variant="outline"
      className={cn(
        "cursor-pointer hover:bg-primary/10 hover:border-primary/50 transition-colors",
        className,
      )}
    >
      <button
        data-testid="citation-badge"
        type="button"
        onClick={() => onOpen?.(id)}
        aria-label={`Open citation ${id}`}
      >
        [{id}]
      </button>
    </Badge>
  )
}
