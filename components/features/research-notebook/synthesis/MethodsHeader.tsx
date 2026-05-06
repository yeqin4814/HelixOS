'use client'

import React, { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { rerunSynthesisFromScreening } from '@/lib/actions/research/screening-actions'

interface MethodsSnapshot {
  searchQuery: string
  includedSourceIds: string[]
  excludedSourceIds: string[]
  lastRerunAt: Date
  rerunCount: number
  screener: string
}

interface MethodsHeaderProps {
  notebookId: string
  methodsSnapshot: MethodsSnapshot | null
  onRerunComplete: (result: any) => void
  showDelta?: boolean
  compact?: boolean
}

const MethodsHeader: React.FC<MethodsHeaderProps> = ({
  notebookId,
  methodsSnapshot,
  onRerunComplete,
  showDelta = false,
  compact = false,
}) => {
  const [isRerunning, setIsRerunning] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)

  const handleRerun = async () => {
    setIsRerunning(true)
    try {
      const result = await rerunSynthesisFromScreening(notebookId, methodsSnapshot)
      onRerunComplete(result)
      setShowConfirmation(false)
    } finally {
      setIsRerunning(false)
    }
  }

  if (!methodsSnapshot) {
    return (
      <div className="p-4 bg-muted/30 border border-border/50 rounded-lg">
        <p className="text-sm text-muted-foreground">No screening decisions yet</p>
      </div>
    )
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const includeCount = methodsSnapshot.includedSourceIds.length
  const excludeCount = methodsSnapshot.excludedSourceIds.length

  if (compact) {
    return (
      <div className="methods-header-compact p-3 bg-muted/20 border border-border/50 rounded-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 text-sm">
            <span className="font-semibold">{includeCount}</span> included ·{' '}
            <span className="font-semibold">{excludeCount}</span> excluded
          </div>
          <button
            onClick={() => setShowConfirmation(true)}
            disabled={isRerunning}
            className="px-3 py-1 text-sm font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          >
            <RefreshCw className={`w-4 h-4 ${isRerunning ? 'animate-spin' : ''}`} />
            Rerun
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 bg-card border border-border/50 rounded-lg space-y-3">
      {/* Query & Counts */}
      <div>
        <p className="text-sm text-muted-foreground mb-1">
          Searched: <span className="font-semibold text-foreground">{methodsSnapshot.searchQuery}</span>
        </p>
        <div className="flex gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Sources included:</span>{' '}
            <span className="font-semibold text-green-600">{includeCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Sources excluded:</span>{' '}
            <span className="font-semibold text-red-600">{excludeCount}</span>
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="text-xs text-muted-foreground space-y-1">
        <p>Screened by: {methodsSnapshot.screener}</p>
        <p>Last updated: {formatDate(methodsSnapshot.lastRerunAt)}</p>
        <p>Rerun {methodsSnapshot.rerunCount} times</p>
      </div>

      {/* Delta Information */}
      {showDelta && (
        <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-800">
          <p>These sources will be used to regenerate synthesis.</p>
        </div>
      )}

      {/* Rerun Button */}
      <button
        onClick={() => setShowConfirmation(true)}
        disabled={isRerunning}
        className="w-full px-4 py-2 text-sm font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        <RefreshCw className={`w-4 h-4 ${isRerunning ? 'animate-spin' : ''}`} />
        {isRerunning ? 'Regenerating...' : 'Rerun Synthesis'}
      </button>

      {/* Confirmation Dialog */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border border-border rounded-lg p-6 max-w-sm mx-auto">
            <h3 className="text-lg font-semibold mb-2">Confirm Synthesis Rerun</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Regenerate synthesis based on screened sources? This will create a new version using the {includeCount}{' '}
              included sources.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 px-4 py-2 text-sm font-medium rounded border border-border hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRerun}
                disabled={isRerunning}
                className="flex-1 px-4 py-2 text-sm font-medium rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRerunning ? 'Regenerating...' : 'Rerun'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MethodsHeader
