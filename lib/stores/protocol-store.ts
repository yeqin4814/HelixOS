/**
 * S3 Fix: Protocol Store — Decomposed into Zustand Slices
 *
 * The original 470-line monolithic store violated SRP by mixing:
 *   1. CRUD operations (fetch, create, update, save, delete)
 *   2. Versioning (snapshot, rollback)
 *   3. Audit logging
 *   4. Nexus sandbox state
 *   5. AI orchestration
 *
 * Each concern is now a composable slice that can be tested,
 * maintained, and extended independently.
 *
 * Re-exports the combined store under the original `useProtocolStore`
 * name for backward compatibility — no consumer changes required.
 */

export {
  useProtocolStore,
  type ProtocolState,
  type PICO,
  type ProtocolVersion,
  type MethodStep,
} from './protocol-store-composed'

// Slice exports for advanced consumers
export { type CrudSlice } from './slices/protocol-crud-slice'
export { type VersionSlice } from './slices/protocol-version-slice'
export { type AuditSlice } from './slices/protocol-audit-slice'
export { type NexusSlice } from './slices/protocol-nexus-slice'
export { type IntelligenceSlice } from './slices/protocol-intelligence-slice'
