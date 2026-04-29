/**
 * Intelligence Slice — Handles AI orchestration and protocol uploads.
 */
import type { StateCreator } from 'zustand'
import { classifyStoreError } from '../store-error'
import type { SharedProtocolState, ProtocolState } from './protocol-types'
import { initialPICO } from './protocol-types'
import type { CrudSlice } from './protocol-crud-slice'

export interface IntelligenceSlice {
  orchestrateProtocol: () => Promise<void>
  uploadProtocol: (file: File) => Promise<void>
}

/**
 * Intelligence slice depends on CrudSlice's `saveProtocol` method.
 * This is expressed via the combined state type parameter.
 */
export const createIntelligenceSlice: StateCreator<
  SharedProtocolState & CrudSlice & IntelligenceSlice, [], [], IntelligenceSlice
> = (set, get) => ({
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
                type: 'info' as const
              }))
            ],
            methodsLog: [
              ...state.activeProtocol.methodsLog,
              ...(data.methodsLog || [])
            ]
          } : null,
          isLoading: false
        }));

        await get().saveProtocol();
      } else {
        throw new Error(result.error || 'Orchestration failed');
      }
    } catch (error) {
      set({ error: classifyStoreError(error, 'orchestration'), isLoading: false });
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
})
