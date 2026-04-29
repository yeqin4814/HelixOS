/**
 * Audit Slice — Handles protocol audit logging.
 */
import type { StateCreator } from 'zustand'
import type { SharedProtocolState, AuditLogEntry } from './protocol-types'

export interface AuditSlice {
  addAuditLog: (log: Omit<AuditLogEntry, 'timestamp'>) => void
  clearAuditLogs: () => void
}

export const createAuditSlice: StateCreator<SharedProtocolState & AuditSlice, [], [], AuditSlice> = (set) => ({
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
})
