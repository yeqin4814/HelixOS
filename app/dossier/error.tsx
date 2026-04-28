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
    console.error('Dossier Module Error:', error)
  }, [error])

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-amber-500/10 blur-3xl rounded-full" />
        <div className="relative p-6 rounded-full bg-amber-500/5 border border-amber-500/20">
          <AlertCircle className="h-12 w-12 text-amber-500" />
        </div>
      </div>
      
      <div className="max-w-md space-y-4">
        <h2 className="text-2xl font-black tracking-tight uppercase text-foreground">
          Dossier Access Error
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          We encountered an issue retrieving the scientific dossier or initializing the surveillance stream. Your progress has been saved locally.
        </p>
        
        <div className="p-4 bg-slate-900/50 rounded-xl border border-border/50 text-left overflow-hidden">
          <p className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest mb-2">Diagnostic Data</p>
          <p className="text-[11px] font-mono text-amber-500/80 break-words">
            {error.message || "DOSSIER_LIFECYCLE_FAILURE"}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            onClick={reset}
            variant="default"
            className="rounded-full px-6 bg-amber-600 hover:bg-amber-700 text-white"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Resume Lifecycle
          </Button>
          <Link href="/">
            <Button variant="outline" className="rounded-full px-6">
              <Home className="h-4 w-4 mr-2" />
              Return to OS
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
