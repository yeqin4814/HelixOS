import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { StoreError, classifyStoreError } from './store-error'

export interface MethodStep {
  id: string;
  agent: string;
  action: string;
  detail: string;
  timestamp: string;
  type: 'tool' | 'thought' | 'result' | 'error' | 'governance';
  source?: string;
}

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
  status: 'draft' | 'planning' | 'researching' | 'drafting' | 'reviewing' | 'refining' | 'completed' | 'locked'
  lastModified: string
  rationale: string
  groundingLinks: string[]
  tasks: { id: string; title: string; completed?: boolean }[]
  nexusSandboxId?: string
  nexusStatus?: 'idle' | 'provisioning' | 'ready' | 'failed'
  auditLogs: { timestamp: string; message: string; type: 'info' | 'allow' | 'deny' | 'error' }[]
  versions: ProtocolVersion[]
  
  // expansion fields
  methodsLog: MethodStep[]
  qualityScore: number
  refinementCount: number
  studyType?: 'interventional' | 'observational' | 'qualitative' | 'diagnostic' | 'systematic_review' | 'registry'
  methodology?: 'RCT' | 'Cohort' | 'Case-Control' | 'Cross-Sectional' | 'Focus-Group' | 'Meta-Analysis'
  irbReviewLevel?: 'exempt' | 'expedited' | 'full_board'
}



interface ProtocolStore {
  activeProtocol: ProtocolState | null
  protocols: ProtocolState[]
  isLoading: boolean
  error: StoreError | null
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
  
  // Actions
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
  uploadProtocol: (file: File) => Promise<void>
  
  // Versioning Actions
  createVersion: (rationale: string, author?: ProtocolVersion['author']) => Promise<void>
  rollbackToVersion: (versionId: string) => void
  
  // Nexus Actions
  setNexusSandbox: (id: string, status: ProtocolState['nexusStatus']) => void
  addAuditLog: (log: Omit<ProtocolState['auditLogs'][0], 'timestamp'>) => void
  clearAuditLogs: () => void

  // Intelligence Actions
  orchestrateProtocol: () => Promise<void>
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
      isLoading: false,
      error: null,
      saveStatus: 'idle',

      clearError: () => set({ error: null }),

      fetchProtocols: async () => {
        set({ isLoading: true });
        try {
          const response = await fetch('/api/protocols');
          if (!response.ok) throw new Error('Failed to fetch protocols');
          const data = await response.json();
          
          // Map snake_case to camelCase if needed, but repository already handles most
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
            // These might need separate version/log/task fetching later
            versions: [],
            auditLogs: [],
            methodsLog: [],
            groundingLinks: [],
            tasks: []
          }));

          set({ protocols: mappedProtocols, isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unknown error";
          set({ error: classifyStoreError(error, 'fetch'), isLoading: false });
        }
      },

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

      createVersion: async (rationale, author) => {
        const { activeProtocol } = get();
        if (!activeProtocol) return;

        const newVersion: ProtocolVersion = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          author: author || { id: 'user-1', name: 'Lead Researcher', type: 'human' },
          rationale,
          pico: { ...activeProtocol.pico },
          title: activeProtocol.title,
          description: activeProtocol.description,
          status: activeProtocol.status
        }

        try {
          const response = await fetch(`/api/protocols/${activeProtocol.id}/versions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newVersion)
          });

          if (!response.ok) throw new Error('Version creation failed');

          set((state) => ({
            activeProtocol: state.activeProtocol ? {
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
            } : null
          }));
        } catch (error) {
          set({ error: classifyStoreError(error, 'version') });
        }
      },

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

      orchestrateProtocol: async () => {
        const { activeProtocol } = get();
        if (!activeProtocol) return;

        set({ isLoading: true, error: null });
        
        try {
          const { orchestrateProtocol } = await import('@/lib/actions/protocol-intelligence');
          const result = await orchestrateProtocol(activeProtocol.id, activeProtocol.description || activeProtocol.title);

          if (result.success && result.data) {
            const data = result.data;
            set((state) => ({
              activeProtocol: state.activeProtocol ? {
                ...state.activeProtocol,
                pico: data.pico || state.activeProtocol.pico,
                tasks: data.tasks || state.activeProtocol.tasks,
                status: data.status as ProtocolState['status'],
                qualityScore: data.qualityScore,
                refinementCount: data.iterations,
                studyType: data.studyType,
                methodology: data.methodology,
                auditLogs: [
                  ...state.activeProtocol.auditLogs,
                  ...(data.audit_notes || []).map((msg: string) => ({
                    timestamp: new Date().toISOString(),
                    message: msg,
                    type: 'info'
                  }))
                ],
                methodsLog: [
                  ...state.activeProtocol.methodsLog,
                  ...(data.methodsLog || [])
                ]
              } : null,
              isLoading: false
            }));
            
            // Save the refined protocol
            await get().saveProtocol();
          } else {
            throw new Error(result.error || 'Orchestration failed');
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unknown error";
          set({ 
            error: classifyStoreError(error, 'orchestration'), 
            isLoading: false 
          });
        }
      },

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
              id: data.id || crypto.randomUUID(),
              title: data.title || file.name.replace('.docx', '').replace('.pdf', ''),
              description: data.description || '',
              pico: data.pico || { ...initialPICO },
              status: data.status || 'draft',
              tasks: data.tasks || [],
              lastModified: new Date().toISOString(),
              rationale: '',
              groundingLinks: data.source_file_path ? [data.source_file_path] : [],
              nexusStatus: 'idle',
              auditLogs: [{ 
                timestamp: new Date().toISOString(), 
                message: `Protocol draft "${file.name}" uploaded and started agentic refinement (${data.status}). Artifact stored at ${data.source_file_path || 'unknown'}.`, 
                type: 'info' 
              }],
              versions: [],
              methodsLog: data.methodsLog || [],
              qualityScore: data.qualityScore || 0,
              refinementCount: data.refinementCount || 0,
              studyType: data.studyType || 'interventional',
              methodology: data.methodology || 'RCT',
              irbReviewLevel: data.irbReviewLevel || 'expedited'
            }


            set((state) => ({ 
              protocols: [...state.protocols, newProtocol],
              activeProtocol: newProtocol 
            }))
            
            // Persist to backend
            await fetch(`/api/protocols/${newProtocol.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newProtocol)
            });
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
