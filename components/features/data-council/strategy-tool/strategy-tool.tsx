'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { StrategyNeed, StrategyPhase, StrategyToolState, ExecutionArtifact } from './types'
import { PhaseHeader } from './shared/phase-header'
import { NeedBreadcrumb } from './shared/need-breadcrumb'
import { SensePhase } from './phases/sense-phase'
import { DecidePhase } from './phases/decide-phase'
import { ActionPhase } from './phases/action-phase'

/**
 * Unified Data Council Strategy Tool
 * Three sequential phases: SENSE → DECIDE → ACTION
 * 
 * State Management:
 * - URL-backed: ?tool=strategy&phase=sense|decide|action&need=<ta>:<usecase>
 * - React state: selectedNeed, recommendation, auditContext, decision
 * 
 * Navigation:
 * - Previous/Next buttons with enabled/disabled logic
 * - URL params drive tab changes
 * - Breadcrumb shows current need context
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

  const handlePrevious = () => {
    if (phase === 'decide') updatePhase('sense')
    else if (phase === 'action') updatePhase('decide')
  }

  const handleNext = () => {
    if (phase === 'sense') updatePhase('decide')
    else if (phase === 'decide') updatePhase('action')
  }

  const canPrevious = phase !== 'sense'
  const canNext = 
    (phase === 'sense' && state.selectedNeed !== null) ||
    (phase === 'decide' && state.decision !== null) ||
    phase === 'action' // ACTION phase can be revisited

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-muted/30 px-6 py-3">
        <NeedBreadcrumb need={state.selectedNeed} />
      </div>

      {/* Phase header with nav buttons */}
      <PhaseHeader
        phase={phase}
        phaseNumber={phase === 'sense' ? 1 : phase === 'decide' ? 2 : 3}
        onPrevious={handlePrevious}
        onNext={handleNext}
        canPrevious={canPrevious}
        canNext={canNext}
      />

      {/* Phase content */}
      {phase === 'sense' && (
        <SensePhase state={state} onNeedSelected={handleSelectNeed} />
      )}
      {phase === 'decide' && <DecidePhase state={state} onDecisionMade={handleDecision} />}
      {phase === 'action' && <ActionPhase state={state} onExecutionComplete={handleExecutionComplete} />}
    </div>
  )
}
