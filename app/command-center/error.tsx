'use client'

import { AlertTriangle, RotateCcw, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'

export default function CommandCenterError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 animate-in fade-in duration-500">
      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-destructive/10 text-destructive ring-8 ring-destructive/5">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="text-xl font-heading font-black tracking-tight">Command Center Error</h2>
        <p className="text-sm text-muted-foreground max-w-md">
          {error.message || 'An unexpected error occurred in the Command Center.'}
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-xs font-bold uppercase tracking-widest shadow-md hover:scale-105 transition-all active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retry
        </button>
        <Link
          href="/command-center"
          className="flex items-center gap-2 px-6 py-2.5 border border-border rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-accent transition-all active:scale-95"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          Governance
        </Link>
      </div>
    </div>
  )
}
