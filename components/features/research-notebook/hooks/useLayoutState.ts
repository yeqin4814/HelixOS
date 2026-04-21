'use client'

import { useState, useEffect, useCallback } from 'react'
import { loadLayoutState, saveLayoutState, type LayoutState } from '../utils/layoutStorage'

interface UseLayoutStateReturn {
  state: LayoutState
  isHydrated: boolean
  updateColumnWidths: (widths: LayoutState['columnWidths']) => void
  updateCollapseState: (side: 'left' | 'right', collapsed: boolean) => void
  setActiveTab: (tab: string) => void
  setAgentMode: (mode: string) => void
}

/**
 * Hook for managing Research Notebook layout state with localStorage persistence
 * Prevents hydration mismatch by tracking hydration status
 */
export function useLayoutState(): UseLayoutStateReturn {
  const [state, setState] = useState<LayoutState>(() => {
    // Initialize with defaults on first render (client-side)
    // This prevents hydration mismatch with server
    return {
      columnWidths: { left: 240, right: 320 },
      collapseStates: { left: false, right: false },
      activeTab: 'discover',
      agentMode: 'Research Assistant',
      tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' },
    }
  })

  const [isHydrated, setIsHydrated] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const loadedState = loadLayoutState()
    setState(loadedState)
    setIsHydrated(true)
  }, [])

  const updateColumnWidths = useCallback((widths: LayoutState['columnWidths']) => {
    setState((prev) => {
      const updated = { ...prev, columnWidths: widths }
      saveLayoutState(updated)
      return updated
    })
  }, [])

  const updateCollapseState = useCallback((side: 'left' | 'right', collapsed: boolean) => {
    setState((prev) => {
      const updated = {
        ...prev,
        collapseStates: { ...prev.collapseStates, [side]: collapsed },
      }
      saveLayoutState(updated)
      return updated
    })
  }, [])

  const setActiveTab = useCallback((tab: string) => {
    setState((prev) => {
      const updated = { ...prev, activeTab: tab }
      saveLayoutState(updated)
      return updated
    })
  }, [])

  const setAgentMode = useCallback((mode: string) => {
    setState((prev) => {
      const updated = { ...prev, agentMode: mode }
      saveLayoutState(updated)
      return updated
    })
  }, [])

  return {
    state,
    isHydrated,
    updateColumnWidths,
    updateCollapseState,
    setActiveTab,
    setAgentMode,
  }
}
