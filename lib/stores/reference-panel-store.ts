import { create } from 'zustand'

import type { FindingCard } from '@helix/core-domain'

interface ReferencePanelStore {
  isOpen: boolean
  findings: FindingCard[]
  isLoading: boolean
  error: string | null
  openPanel: () => void
  closePanel: () => void
  addFinding: (finding: FindingCard) => void
  removeFinding: (findingId: string) => void
  clearFindings: () => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useReferencePanelStore = create<ReferencePanelStore>((set) => ({
  isOpen: false,
  findings: [],
  isLoading: false,
  error: null,
  openPanel: () => set({ isOpen: true }),
  closePanel: () => set({ isOpen: false }),
  addFinding: (finding) =>
    set((state) => ({
      findings: state.findings.some((entry) => entry.id === finding.id)
        ? state.findings
        : [...state.findings, finding],
    })),
  removeFinding: (findingId) =>
    set((state) => ({
      findings: state.findings.filter((entry) => entry.id !== findingId),
    })),
  clearFindings: () => set({ findings: [], isOpen: false, error: null, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))
