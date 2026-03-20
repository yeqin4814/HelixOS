import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PICO {
  population: string
  intervention: string
  comparison: string
  outcome: string
}

export interface ProtocolVersion {
  id: string
  timestamp: string
  author: { id: string; name: string; type: 'human' | 'agent' }
  rationale: string
  pico: PICO
  title: string
  description: string
  status: ProtocolState['status']
}

export interface ProtocolState {
  id: string
  title: string
  description: string
  pico: PICO
  status: 'draft' | 'planning' | 'researching' | 'drafting' | 'reviewing' | 'completed' | 'locked'
  lastModified: string
  rationale: string
  groundingLinks: string[]
  tasks: { id: string; title: string; completed?: boolean }[]
  nexusSandboxId?: string
  nexusStatus?: 'idle' | 'provisioning' | 'ready' | 'failed'
  auditLogs: { timestamp: string; message: string; type: 'info' | 'allow' | 'deny' | 'error' }[]
  versions: ProtocolVersion[]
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
  
  // Versioning Actions
  createVersion: (rationale: string, author?: ProtocolVersion['author']) => void
  rollbackToVersion: (versionId: string) => void
  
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
          tasks: [],
          nexusStatus: 'idle',
          auditLogs: [],
          versions: []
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

      createVersion: (rationale, author) => set((state) => {
        if (!state.activeProtocol) return state

        const newVersion: ProtocolVersion = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          author: author || { id: 'user-1', name: 'Lead Researcher', type: 'human' },
          rationale,
          pico: { ...state.activeProtocol.pico },
          title: state.activeProtocol.title,
          description: state.activeProtocol.description,
          status: state.activeProtocol.status
        }

        return {
          activeProtocol: {
            ...state.activeProtocol,
            versions: [newVersion, ...state.activeProtocol.versions],
            auditLogs: [
              ...state.activeProtocol.auditLogs,
              { 
                timestamp: new Date().toISOString(), 
                message: `New version created: ${rationale}`, 
                type: 'info' 
              }
            ]
          }
        }
      }),

      rollbackToVersion: (versionId) => set((state) => {
        if (!state.activeProtocol) return state
        const version = state.activeProtocol.versions.find(v => v.id === versionId)
        if (!version) return state

        return {
          activeProtocol: {
            ...state.activeProtocol,
            title: version.title,
            description: version.description,
            pico: { ...version.pico },
            status: version.status,
            lastModified: new Date().toISOString(),
            auditLogs: [
              ...state.activeProtocol.auditLogs,
              { 
                timestamp: new Date().toISOString(), 
                message: `Rolled back to version from ${new Date(version.timestamp).toLocaleString()}`, 
                type: 'info' 
              }
            ]
          }
        }
      }),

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
              status: data.status || 'draft',
              tasks: data.tasks || [],
              lastModified: new Date().toISOString(),
              rationale: '',
              groundingLinks: [],
              nexusStatus: 'idle',
              auditLogs: [{ 
                timestamp: new Date().toISOString(), 
                message: `Protocol draft "${file.name}" uploaded and started agentic refinement (${data.status}).`, 
                type: 'info' 
              }],
              versions: []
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
