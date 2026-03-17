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
  nexusSandboxId?: string
  nexusStatus?: 'idle' | 'provisioning' | 'ready' | 'failed'
  auditLogs: { timestamp: string; message: string; type: 'info' | 'allow' | 'deny' | 'error' }[]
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
  uploadProtocol: (file: File) => Promise<void>
  
  // Nexus Actions
  setNexusSandbox: (id: string, status: ProtocolState['nexusStatus']) => void
  addAuditLog: (log: Omit<ProtocolState['auditLogs'][0], 'timestamp'>) => void
  clearAuditLogs: () => void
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
          groundingLinks: [],
          nexusStatus: 'idle',
          auditLogs: []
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
      })),

      setNexusSandbox: (id, status) => set((state) => ({
        activeProtocol: state.activeProtocol
          ? { ...state.activeProtocol, nexusSandboxId: id, nexusStatus: status }
          : null
      })),

      addAuditLog: (log) => set((state) => ({
        activeProtocol: state.activeProtocol
          ? { 
              ...state.activeProtocol, 
              auditLogs: [...state.activeProtocol.auditLogs, { ...log, timestamp: new Date().toISOString() }]
            }
          : null
      })),

      clearAuditLogs: () => set((state) => ({
        activeProtocol: state.activeProtocol
          ? { ...state.activeProtocol, auditLogs: [] }
          : null
      })),

      uploadProtocol: async (file: File) => {
        const formData = new FormData()
        formData.append('file', file)

        try {
          const response = await fetch('/api/protocol/upload', {
            method: 'POST',
            body: formData,
          })

          const data = await response.json()
          if (response.ok) {
            const newProtocol: ProtocolState = {
              id: crypto.randomUUID(),
              title: data.title || file.name.replace('.docx', ''),
              description: data.description || '',
              pico: data.pico || { ...initialPICO },
              status: 'draft',
              lastModified: new Date().toISOString(),
              rationale: '',
              groundingLinks: [],
              nexusStatus: 'idle',
              auditLogs: [{ 
                timestamp: new Date().toISOString(), 
                message: `Protocol draft "${file.name}" uploaded and parsed via AI.`, 
                type: 'info' 
              }]
            }
            set((state) => ({ 
              protocols: [...state.protocols, newProtocol],
              activeProtocol: newProtocol 
            }))
          } else {
            throw new Error(data.error || 'Upload failed')
          }
        } catch (error) {
          console.error('Error uploading protocol:', error)
          throw error
        }
      }
    }),
    {
      name: 'helix-protocol-storage'
    }
  )
)
