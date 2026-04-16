'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { loadLayoutState, saveLayoutState, type LayoutState } from '../utils/layoutStorage'

interface ResearchLayoutContextType {
  state: LayoutState
  isHydrated: boolean
  updateColumnWidths: (widths: LayoutState['columnWidths']) => void
  updateCollapseState: (side: 'left' | 'right', collapsed: boolean) => void
  setActiveTab: (tab: string) => void
  setAgentMode: (mode: string) => void
}

const ResearchLayoutContext = createContext<ResearchLayoutContextType | undefined>(undefined)

export function ResearchLayoutProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LayoutState>({
    columnWidths: { left: 240, right: 320 },
    collapseStates: { left: false, right: false },
    activeTab: 'discover',
    agentMode: 'Research Assistant',
    tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' },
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

  const value = useMemo(() => ({
    state,
    isHydrated,
    updateColumnWidths,
    updateCollapseState,
    setActiveTab,
    setAgentMode,
  }), [state, isHydrated, updateColumnWidths, updateCollapseState, setActiveTab, setAgentMode])

  return (
    <ResearchLayoutContext.Provider value={value}>
      {children}
    </ResearchLayoutContext.Provider>
  )
}

export function useResearchLayout() {
  const context = useContext(ResearchLayoutContext)
  if (context === undefined) {
    throw new Error('useResearchLayout must be used within a ResearchLayoutProvider')
  }
  return context
}
