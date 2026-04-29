/**
 * Nexus Slice — Handles Nexus sandbox state management.
 */
import type { StateCreator } from 'zustand'
import type { SharedProtocolState, ProtocolState } from './protocol-types'

export interface NexusSlice {
  setNexusSandbox: (id: string, status: ProtocolState['nexusStatus']) => void
}

export const createNexusSlice: StateCreator<SharedProtocolState & NexusSlice, [], [], NexusSlice> = (set) => ({
  setNexusSandbox: (id, status) => set((state) => ({
    activeProtocol: state.activeProtocol
      ? { ...state.activeProtocol, nexusSandboxId: id, nexusStatus: status }
      : null
  })),
})
