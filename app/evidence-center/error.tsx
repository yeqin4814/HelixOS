'use client'

import { useEffect } from 'react'
import { AlertCircle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/atomic/button'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Evidence Center Error:', error)
  }, [error])

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-destructive/20 blur-3xl rounded-full" />
        <div className="relative p-6 rounded-full bg-destructive/10 border border-destructive/20">
          <AlertCircle className="h-12 w-12 text-destructive" />
        </div>
      </div>
      
      <div className="max-w-md space-y-4">
        <h2 className="text-2xl font-black tracking-tight uppercase text-foreground">
          System Interruption
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          The Evidence Center encountered a critical exception. This may be due to a synchronization failure or an unavailable analytic engine.
        </p>
        
        <div className="p-4 bg-slate-900/50 rounded-lg border border-border/50 text-left overflow-hidden">
          <p className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest mb-2">Technical Summary</p>
          <p className="text-[11px] font-mono text-destructive/80 break-words">
            {error.message || "INTERNAL_ENGINE_ERROR"}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            onClick={reset}
            variant="default"
            className="rounded-full px-6"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Restart Module
          </Button>
          <Link href="/">
            <Button variant="outline" className="rounded-full px-6">
              <Home className="h-4 w-4 mr-2" />
              Exit to Desk
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
