"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

interface ColumnLayoutState {
  isSourcesOpen: boolean
  isInsightsOpen: boolean
  isChatOpen: boolean
  focusMode: 'standard' | 'immersion' | 'collaboration'
  
  toggleSources: () => void
  toggleInsights: () => void
  toggleChat: () => void
  setFocusMode: (mode: 'standard' | 'immersion' | 'collaboration') => void
  resetLayout: () => void
}

export const useColumnLayout = create<ColumnLayoutState>()(
  persist(
    (set) => ({
      isSourcesOpen: true,
      isInsightsOpen: true,
      isChatOpen: true,
      focusMode: 'standard',

      toggleSources: () => set((state) => ({ isSourcesOpen: !state.isSourcesOpen })),
      toggleInsights: () => set((state) => ({ isInsightsOpen: !state.isInsightsOpen })),
      toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
      
      setFocusMode: (mode) => set({ 
        focusMode: mode,
        isSourcesOpen: mode === 'standard',
        isInsightsOpen: true,
        isChatOpen: mode !== 'immersion'
      }),

      resetLayout: () => set({
        isSourcesOpen: true,
        isInsightsOpen: true,
        isChatOpen: true,
        focusMode: 'standard'
      })
    }),
    {
      name: 'helix-research-layout'
    }
  )
)
