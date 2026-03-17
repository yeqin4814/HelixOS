import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PICO {
  population: string
  intervention: string
  comparison: string
  outcome: string
}

export interface ProtocolState {
  id: string
  title: string
  description: string
  pico: PICO
  status: 'draft' | 'refining' | 'validated' | 'locked'
  lastModified: string
  rationale: string
  groundingLinks: string[]
}

interface ProtocolStore {
  activeProtocol: ProtocolState | null
  protocols: ProtocolState[]
  
  // Actions
  setActiveProtocol: (protocol: ProtocolState | null) => void
  updateProtocol: (updates: Partial<ProtocolState>) => void
  updatePICO: (pico: Partial<PICO>) => void
  setStatus: (status: ProtocolState['status']) => void
  saveProtocol: () => void
  createNewProtocol: () => void
  addGroundingLink: (url: string) => void
  removeGroundingLink: (url: string) => void
}

const initialPICO: PICO = {
  population: '',
  intervention: '',
  comparison: '',
  outcome: ''
}

export const useProtocolStore = create<ProtocolStore>()(
  persist(
    (set, get) => ({
      activeProtocol: null,
      protocols: [],

      setActiveProtocol: (protocol) => set({ activeProtocol: protocol }),

      updateProtocol: (updates) => set((state) => ({
        activeProtocol: state.activeProtocol 
          ? { 
              ...state.activeProtocol, 
              ...updates,
              lastModified: new Date().toISOString()
            } 
          : null
      })),

      updatePICO: (pico) => set((state) => ({
        activeProtocol: state.activeProtocol 
          ? { 
              ...state.activeProtocol, 
              pico: { ...state.activeProtocol.pico, ...pico },
              lastModified: new Date().toISOString()
            } 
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
          groundingLinks: []
        }
        set({ activeProtocol: newProtocol })
      },

      saveProtocol: () => {
        const { activeProtocol, protocols } = get()
        if (!activeProtocol) return

        const index = protocols.findIndex(p => p.id === activeProtocol.id)
        if (index > -1) {
          const newProtocols = [...protocols]
          newProtocols[index] = activeProtocol
          set({ protocols: newProtocols })
        } else {
          set({ protocols: [...protocols, activeProtocol] })
        }
      },

      addGroundingLink: (url) => set((state) => ({
        activeProtocol: state.activeProtocol 
          ? { 
              ...state.activeProtocol, 
              groundingLinks: Array.from(new Set([...state.activeProtocol.groundingLinks, url]))
            } 
          : null
      })),

      removeGroundingLink: (url) => set((state) => ({
        activeProtocol: state.activeProtocol 
          ? { 
              ...state.activeProtocol, 
              groundingLinks: state.activeProtocol.groundingLinks.filter(l => l !== url)
            } 
          : null
      }))
    }),
    {
      name: 'helix-protocol-storage'
    }
  )
)
