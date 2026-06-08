"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface CommandCenterTabShellProps {
  title: string
  subtitle: string
  children: ReactNode
  className?: string
}

export function CommandCenterTabShell({
  title,
  subtitle,
  children,
  className,
}: CommandCenterTabShellProps) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <header className="rounded-xl border border-border/60 bg-card/60 px-4 py-3">
        <h1 className="text-base font-black tracking-tight text-foreground">{title}</h1>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      </header>

      <div className="rounded-xl border border-border/60 bg-background/70 p-4 shadow-sm">
        {children}
      </div>
    </section>
  )
}
