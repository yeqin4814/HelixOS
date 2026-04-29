/**
 * Composed Protocol Store — Merges all slices into a single Zustand store.
 *
 * Backward-compatible: exports the same `useProtocolStore` hook and all
 * types that consumers already import from `protocol-store.ts`.
 *
 * Slice decomposition:
 *   1. CrudSlice — fetch, create, update, save, delete
 *   2. VersionSlice — snapshot and rollback
 *   3. AuditSlice — audit logging
 *   4. NexusSlice — sandbox state
 *   5. IntelligenceSlice — AI orchestration + upload
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { SharedProtocolState } from './slices/protocol-types'
import { createCrudSlice, type CrudSlice } from './slices/protocol-crud-slice'
import { createVersionSlice, type VersionSlice } from './slices/protocol-version-slice'
import { createAuditSlice, type AuditSlice } from './slices/protocol-audit-slice'
import { createNexusSlice, type NexusSlice } from './slices/protocol-nexus-slice'
import { createIntelligenceSlice, type IntelligenceSlice } from './slices/protocol-intelligence-slice'

// Re-export types for backward compat
export type { ProtocolState, PICO, ProtocolVersion, MethodStep } from './slices/protocol-types'

type ProtocolStore = SharedProtocolState & CrudSlice & VersionSlice & AuditSlice & NexusSlice & IntelligenceSlice

export const useProtocolStore = create<ProtocolStore>()(
  persist(
    (...a) => ({
      // --- Shared base state ---
      activeProtocol: null,
      protocols: [],
      isLoading: false,
      error: null,
      saveStatus: 'idle',

      // --- Compose slices ---
      ...createCrudSlice(...a),
      ...createVersionSlice(...a),
      ...createAuditSlice(...a),
      ...createNexusSlice(...a),
      ...createIntelligenceSlice(...a),
    }),
    {
      name: 'helix-protocol-storage'
    }
  )
)
