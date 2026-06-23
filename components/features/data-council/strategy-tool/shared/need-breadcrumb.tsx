import React from "react"
import { ChevronRight } from "lucide-react"
import type { StrategyNeed } from "../types"

interface NeedBreadcrumbProps {
  need: StrategyNeed | null
}

export function NeedBreadcrumb({ need }: NeedBreadcrumbProps) {
  if (!need) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Data Council</span>
        <ChevronRight className="h-4 w-4" />
        <span>Strategy</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Data Council</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
      <span className="text-muted-foreground">Strategy</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
      <span className="font-medium text-foreground">{need.ta}</span>
      <span className="text-muted-foreground">/</span>
      <span className="font-medium text-foreground">{need.useCase}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
          need.tier === "critical"
            ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300"
            : need.tier === "high"
              ? "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300"
              : need.tier === "medium"
                ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300"
                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
        }`}
      >
        {need.tier}
      </span>
    </div>
  )
}
