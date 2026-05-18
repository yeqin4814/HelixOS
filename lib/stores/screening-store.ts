import { create } from 'zustand'

export interface ScreeningDecision {
  sourceId: string
  sourceType?: string
  relevanceScore?: number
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

type ServerScreeningDecisionValue = 'include' | 'exclude' | 'needs_review'

interface ServerScreeningDecision {
  sourceId: string
  sourceType?: string
  relevanceScore?: number
  decision: ServerScreeningDecisionValue | ScreeningDecision['decision']
  explanation?: string
  supportingQuote?: string
  isManualOverride?: boolean
  manualOverride?: boolean
  screenerNotes?: string
  aiReason?: string
}

export function normalizeScreeningDecisionForStore(decision: ServerScreeningDecision): ScreeningDecision {
  const normalizedDecision =
    decision.decision === 'include'
      ? 'included'
      : decision.decision === 'exclude'
        ? 'excluded'
        : decision.decision === 'needs_review'
          ? 'review'
          : decision.decision

  return {
    sourceId: decision.sourceId,
    sourceType: decision.sourceType,
    relevanceScore: decision.relevanceScore,
    decision: normalizedDecision,
    aiReason: decision.explanation?.trim() || decision.aiReason?.trim() || 'Awaiting screening rationale.',
    supportingQuote: decision.supportingQuote?.trim() || '',
    manualOverride: decision.isManualOverride ?? decision.manualOverride ?? false,
    screenerNotes: decision.screenerNotes?.trim() || '',
  }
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
