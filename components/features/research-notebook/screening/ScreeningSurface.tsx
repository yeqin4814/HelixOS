'use client'

import React, { useState, useCallback, useMemo } from 'react'
import { useScreeningStore } from '@/lib/stores/screening-store'
import { saveScreeningDecision } from '@/lib/actions/research/screening-actions'
import ScreeningCard from './ScreeningCard'

interface ScreeningSurfaceProps {
  notebookId: string
}

function toServerDecision(decision: 'included' | 'excluded' | 'review') {
  switch (decision) {
    case 'included':
      return 'include'
    case 'excluded':
      return 'exclude'
    case 'review':
      return 'needs_review'
  }
}

const ScreeningSurface: React.FC<ScreeningSurfaceProps> = ({ notebookId }) => {
  const storedScreeningState = useScreeningStore((state) => state.screeningState)
  const screeningState = useMemo(() => storedScreeningState || [], [storedScreeningState])
  const updateDecision = useScreeningStore((state) => state.updateDecision)
  const [isLoading, setIsLoading] = useState(false)

  const handleDecisionChange = useCallback(
    async (sourceId: string, newDecision: 'included' | 'excluded' | 'review', notes?: string) => {
      const currentDecision = screeningState.find((decision) => decision.sourceId === sourceId)
      if (!currentDecision) {
        return
      }

      setIsLoading(true)
      try {
        // Update local store
        updateDecision({
          sourceId,
          decision: newDecision,
          screenerNotes: notes,
          manualOverride: true,
        })

        // Persist to server
        await saveScreeningDecision({
          notebookId,
          sourceId,
          sourceType: currentDecision.sourceType || 'unknown',
          decision: toServerDecision(newDecision),
          relevanceScore: currentDecision.relevanceScore ?? 0,
          supportingQuote: currentDecision.supportingQuote || undefined,
          explanation: currentDecision.aiReason || 'Manual screening update',
        })
      } finally {
        setIsLoading(false)
      }
    },
    [notebookId, screeningState, updateDecision]
  )

  if (!screeningState || screeningState.length === 0) {
    return (
      <div
        data-testid="screening-surface-empty"
        className="flex items-center justify-center h-full text-center text-muted-foreground"
      >
        <div>
          <p className="text-lg font-semibold mb-2">No screening decisions yet</p>
          <p className="text-sm">Start the screening process to review and curate sources.</p>
        </div>
      </div>
    )
  }

  return (
    <div
      data-testid="screening-surface"
      className="flex flex-col h-full bg-background"
    >
      <div className="flex-1 overflow-y-auto">
        <div data-testid="screening-surface-list" className="space-y-4 p-4">
          {screeningState.map((decision: any) => (
            <ScreeningCard
              key={decision.sourceId}
              sourceId={decision.sourceId}
              decision={decision}
              onDecisionChange={handleDecisionChange}
              isLoading={isLoading}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-border/50 bg-background/50 p-4">
        <div className="text-sm text-muted-foreground">
          <p>
            {screeningState.filter((d: any) => d.decision === 'included').length} included ·{' '}
            {screeningState.filter((d: any) => d.decision === 'excluded').length} excluded ·{' '}
            {screeningState.filter((d: any) => d.decision === 'review').length} needs review
          </p>
        </div>
      </div>
    </div>
  )
}

export default ScreeningSurface
