"use client"

import React from "react"
import { cn } from "@/lib/utils"
import type { RotatingPromptsState } from "@/lib/launcher/use-rotating-prompts"

interface RotatingPromptDisplayProps {
  visiblePrompt: string
  activePrompt: string
  className?: string
  testId?: string
  ariaLabel?: string
  showCursor?: boolean
}

/**
 * Displays animated, rotating prompt suggestions (ghost text).
 * Renders the visible portion of the current prompt with animated cursor.
 */
export function RotatingPromptDisplay({
  visiblePrompt,
  activePrompt,
  className,
  testId,
  ariaLabel,
  showCursor = true,
}: RotatingPromptDisplayProps) {
  return (
    <div
      data-testid={testId ?? "rotating-prompt-display"}
      aria-label={ariaLabel ?? activePrompt}
      className={cn(
        "min-h-[84px] rounded-2xl border border-slate-200",
        "bg-white px-4 py-3 font-sans text-sm leading-6",
        "text-slate-600 dark:border-white/10 dark:bg-white/[0.03]",
        "dark:text-slate-300",
        className,
      )}
    >
      <span>{visiblePrompt}</span>
      {showCursor && (
        <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
      )}
    </div>
  )
}
