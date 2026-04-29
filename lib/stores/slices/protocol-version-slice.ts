/**
 * Version Slice — Handles protocol version snapshots and rollback.
 */
import type { StateCreator } from 'zustand'
import { classifyStoreError } from '../store-error'
import type { SharedProtocolState, ProtocolVersion } from './protocol-types'

export interface VersionSlice {
  createVersion: (rationale: string, author?: ProtocolVersion['author']) => Promise<void>
  rollbackToVersion: (versionId: string) => void
}

export const createVersionSlice: StateCreator<SharedProtocolState & VersionSlice, [], [], VersionSlice> = (set, get) => ({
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
            { timestamp: new Date().toISOString(), message: `New version created: ${rationale}`, type: 'info' }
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
          { timestamp: new Date().toISOString(), message: `Rolled back to version from ${new Date(version.timestamp).toLocaleString()}`, type: 'info' }
        ]
      }
    }
  }),
})
