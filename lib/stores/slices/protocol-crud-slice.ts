/**
 * CRUD Slice — Handles protocol create, read, update, save, delete.
 */
import type { StateCreator } from 'zustand'
import { classifyStoreError } from '../store-error'
import type { SharedProtocolState, ProtocolState, PICO } from './protocol-types'
import { initialPICO } from './protocol-types'

export interface CrudSlice {
  clearError: () => void
  fetchProtocols: () => Promise<void>
  setActiveProtocol: (protocol: ProtocolState | null) => void
  updateProtocol: (updates: Partial<ProtocolState>) => void
  updatePICO: (pico: Partial<PICO>) => void
  setStatus: (status: ProtocolState['status']) => void
  saveProtocol: () => Promise<void>
  createNewProtocol: () => void
  deleteProtocol: (id: string) => Promise<void>
  addGroundingLink: (url: string) => void
  removeGroundingLink: (url: string) => void
}

export const createCrudSlice: StateCreator<SharedProtocolState & CrudSlice, [], [], CrudSlice> = (set, get) => ({
  clearError: () => set({ error: null }),

  fetchProtocols: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch('/api/protocols');
      if (!response.ok) throw new Error('Failed to fetch protocols');
      const data = await response.json();

      const mappedProtocols: ProtocolState[] = (data as Record<string, any>[]).map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        pico: {
          population: p.population || '',
          intervention: p.intervention || '',
          comparison: p.comparison || '',
          outcome: p.outcome || ''
        },
        status: p.status,
        rationale: p.rationale || '',
        lastModified: p.updated_at || p.last_saved,
        qualityScore: p.quality_score,
        refinementCount: p.refinement_count,
        studyType: p.study_type,
        methodology: p.methodology,
        irbReviewLevel: p.irb_review_level,
        versions: [],
        auditLogs: [],
        methodsLog: [],
        groundingLinks: [],
        tasks: []
      }));

      set({ protocols: mappedProtocols, isLoading: false });
    } catch (error) {
      set({ error: classifyStoreError(error, 'fetch'), isLoading: false });
    }
  },

  setActiveProtocol: (protocol) => set({ activeProtocol: protocol }),

  updateProtocol: (updates) => set((state) => ({
    activeProtocol: state.activeProtocol
      ? { ...state.activeProtocol, ...updates, lastModified: new Date().toISOString() }
      : null
  })),

  updatePICO: (pico) => set((state) => ({
    activeProtocol: state.activeProtocol
      ? { ...state.activeProtocol, pico: { ...state.activeProtocol.pico, ...pico }, lastModified: new Date().toISOString() }
      : null
  })),

  setStatus: (status) => set((state) => ({
    activeProtocol: state.activeProtocol
      ? { ...state.activeProtocol, status }
      : null
  })),

  createNewProtocol: () => {
    const newProtocol: ProtocolState = {
      id: crypto.randomUUID(),
      title: 'Untitled Protocol',
      description: '',
      pico: { ...initialPICO },
      status: 'draft',
      lastModified: new Date().toISOString(),
      rationale: '',
      groundingLinks: [],
      tasks: [],
      nexusStatus: 'idle',
      auditLogs: [],
      versions: [],
      methodsLog: [],
      qualityScore: 0,
      refinementCount: 0,
      studyType: 'interventional',
      methodology: 'RCT',
      irbReviewLevel: 'expedited'
    }
    set({ activeProtocol: newProtocol })
  },

  saveProtocol: async () => {
    const { activeProtocol, protocols } = get()
    if (!activeProtocol) return

    set({ saveStatus: 'saving', error: null })

    try {
      const response = await fetch(`/api/protocols/${activeProtocol.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activeProtocol)
      });
      if (!response.ok) throw new Error('Save failed');

      const index = protocols.findIndex(p => p.id === activeProtocol.id)
      if (index > -1) {
        const newProtocols = [...protocols]
        newProtocols[index] = activeProtocol
        set({ protocols: newProtocols, saveStatus: 'saved' })
      } else {
        set({ protocols: [...protocols, activeProtocol], saveStatus: 'saved' })
      }
    } catch (error) {
      set({ error: classifyStoreError(error, 'save'), saveStatus: 'error' });
    }
  },

  deleteProtocol: async (id: string) => {
    try {
      const response = await fetch(`/api/protocols/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');

      set((state) => ({
        protocols: state.protocols.filter(p => p.id !== id),
        activeProtocol: state.activeProtocol?.id === id ? null : state.activeProtocol
      }));
    } catch (error) {
      set({ error: classifyStoreError(error, 'delete') });
    }
  },

  addGroundingLink: (url) => set((state) => ({
    activeProtocol: state.activeProtocol
      ? { ...state.activeProtocol, groundingLinks: Array.from(new Set([...state.activeProtocol.groundingLinks, url])) }
      : null
  })),

  removeGroundingLink: (url) => set((state) => ({
    activeProtocol: state.activeProtocol
      ? { ...state.activeProtocol, groundingLinks: state.activeProtocol.groundingLinks.filter(l => l !== url) }
      : null
  })),
})
