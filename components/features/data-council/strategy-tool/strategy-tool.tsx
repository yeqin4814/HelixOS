'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { StrategyNeed, StrategyPhase, StrategyToolState, ExecutionArtifact } from './types'
import { PhaseHeader } from './shared/phase-header'
import { SensePhase } from './phases/sense-phase'
import { DecidePhase } from './phases/decide-phase'
import { ActionPhase } from './phases/action-phase'

/**
 * Unified Data Council Strategy Tool
 * Primary phase: SENSE with inline workflow rail for actions
 * 
 * State Management:
 * - URL-backed: ?tool=strategy&phase=sense|decide|action&need=<ta>:<usecase>
 * - React state: selectedNeed, recommendation, auditContext, decision
 *
 * Navigation:
 * - Inline workflow rail handles action progression (discover → recommend → execute)
 * - Multi-phase navigation removed (redundant with inline workflow)
 * - SENSE phase is the primary UI surface
 */
export function StrategyTool() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Parse URL state
  const urlPhase = (searchParams.get('phase') as StrategyPhase) || 'sense'
  const needKey = searchParams.get('need') // ta:usecase format
  const [phase, setPhase] = useState<StrategyPhase>(urlPhase)

  // UI state
  const [state, setState] = useState<StrategyToolState>({
    currentPhase: phase,
    selectedNeed: null,
    recommendation: null,
    auditContext: null,
    decision: null,
    executionArtifact: null,
  })

  // Sync URL phase to local phase state
  useEffect(() => {
    setPhase(urlPhase)
    setState((prev) => ({ ...prev, currentPhase: urlPhase }))
  }, [urlPhase])

  // Navigation handlers
  const updatePhase = (newPhase: StrategyPhase) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('phase', newPhase)
    if (needKey) params.set('need', needKey)
    router.push(`?${params.toString()}`)
  }

  const handleSelectNeed = (need: StrategyNeed) => {
    const needKey = `${need.ta}:${need.useCase}`
    setState((prev) => ({ ...prev, selectedNeed: need }))

    // Update URL with selected need
    const params = new URLSearchParams(searchParams.toString())
    params.set('need', needKey)
    router.push(`?${params.toString()}`)
  }

  const handleDecision = (decision: StrategyToolState["decision"]) => {
    setState((prev) => ({ ...prev, decision }))
  }

  const handleExecutionComplete = (artifact: ExecutionArtifact) => {
    setState((prev) => ({ ...prev, executionArtifact: artifact }))
  }

  return (
    <div className="flex h-screen flex-col bg-background" data-testid="strategy-tool">
      {/* Phase header */}
      <PhaseHeader phase={phase} />

      {/* Phase content */}
      {phase === 'sense' && (
        <SensePhase state={state} onNeedSelected={handleSelectNeed} />
      )}
      {phase === 'decide' && <DecidePhase state={state} onDecisionMade={handleDecision} />}
      {phase === 'action' && <ActionPhase state={state} onExecutionComplete={handleExecutionComplete} />}
    </div>
  )
}
