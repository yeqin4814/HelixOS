'use client'

import React from 'react'
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react'

interface ScreeningCardProps {
  sourceId: string
  decision: {
    sourceId: string
    decision: 'included' | 'excluded' | 'review'
    aiReason: string
    supportingQuote: string
    manualOverride: boolean
    screenerNotes: string
  }
  onDecisionChange: (sourceId: string, decision: 'included' | 'excluded' | 'review', notes?: string) => void
  isLoading: boolean
}

const ScreeningCard: React.FC<ScreeningCardProps> = ({ sourceId, decision, onDecisionChange, isLoading }) => {
  const getDecisionIcon = () => {
    switch (decision.decision) {
      case 'included':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case 'excluded':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'review':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
    }
  }

  const getDecisionBadgeColor = () => {
    switch (decision.decision) {
      case 'included':
        return 'bg-green-100 text-green-800'
      case 'excluded':
        return 'bg-red-100 text-red-800'
      case 'review':
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getDecisionLabel = () => {
    switch (decision.decision) {
      case 'included':
        return 'Included'
      case 'excluded':
        return 'Excluded'
      case 'review':
        return 'Needs Review'
    }
  }

  return (
    <div
      data-testid={`screening-card-${sourceId}`}
      className="border border-border/50 rounded-lg p-4 bg-card hover:border-border/80 transition-colors"
    >
      {/* Header: Status & Source ID */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {getDecisionIcon()}
          <span className="text-sm font-medium text-foreground">{sourceId}</span>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-semibold ${getDecisionBadgeColor()}`}>
          {getDecisionLabel()}
        </div>
      </div>

      {/* Supporting Quote */}
      <div className="mb-3">
        <p
          data-testid={`screening-card-quote-${sourceId}`}
          className="text-sm text-foreground italic border-l-2 border-primary/50 pl-3 py-2 bg-muted/30 rounded"
        >
          "{decision.supportingQuote}"
        </p>
      </div>

      {/* AI Reason */}
      <div className="mb-3">
        <p className="text-xs text-muted-foreground font-semibold mb-1">AI Recommendation:</p>
        <p className="text-sm text-foreground">{decision.aiReason}</p>
      </div>

      {/* Manual Override Indicator */}
      {decision.manualOverride && (
        <div
          data-testid={`manual-override-indicator-${sourceId}`}
          className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800"
        >
          ✓ Manually reviewed by screener
        </div>
      )}

      {/* Screener Notes */}
      {decision.screenerNotes && (
        <div className="mb-3">
          <p className="text-xs text-muted-foreground font-semibold mb-1">Notes:</p>
          <p className="text-sm text-foreground">{decision.screenerNotes}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2 border-t border-border/50">
        <button
          onClick={() => onDecisionChange(sourceId, 'included')}
          disabled={isLoading || decision.decision === 'included'}
          className="flex-1 px-3 py-2 text-sm font-medium rounded bg-green-100 text-green-800 hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Include
        </button>
        <button
          onClick={() => onDecisionChange(sourceId, 'excluded')}
          disabled={isLoading || decision.decision === 'excluded'}
          className="flex-1 px-3 py-2 text-sm font-medium rounded bg-red-100 text-red-800 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Exclude
        </button>
        <button
          onClick={() => onDecisionChange(sourceId, 'review')}
          disabled={isLoading || decision.decision === 'review'}
          className="flex-1 px-3 py-2 text-sm font-medium rounded bg-yellow-100 text-yellow-800 hover:bg-yellow-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Review
        </button>
      </div>
    </div>
  )
}

export default ScreeningCard
