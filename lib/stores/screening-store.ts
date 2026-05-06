import { create } from 'zustand'

export interface ScreeningDecision {
  sourceId: string
  decision: 'included' | 'excluded' | 'review'
  aiReason: string
  supportingQuote: string
  manualOverride: boolean
  screenerNotes: string
}

interface ScreeningStore {
  screeningState: ScreeningDecision[]
  updateDecision: (decision: Partial<ScreeningDecision> & { sourceId: string }) => void
  setScreeningState: (state: ScreeningDecision[]) => void
  clearScreening: () => void
}

export const useScreeningStore = create<ScreeningStore>((set) => ({
  screeningState: [],

  updateDecision: (decision) =>
    set((state) => ({
      screeningState: state.screeningState.map((d) =>
        d.sourceId === decision.sourceId
          ? {
              ...d,
              decision: decision.decision || d.decision,
              screenerNotes: decision.screenerNotes || d.screenerNotes,
              manualOverride: decision.manualOverride !== undefined ? decision.manualOverride : d.manualOverride,
            }
          : d
      ),
    })),

  setScreeningState: (state) => set({ screeningState: state }),

  clearScreening: () => set({ screeningState: [] }),
}))
