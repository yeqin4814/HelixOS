import { create } from 'zustand'
import { VENDORS } from '@/components/features/management/partnership/mock-data'
import type { VendorData } from '@/components/features/management/partnership/types'
import { bandPartnershipStatus } from '@/lib/domain/partnerships/partnership-status-service'

/**
 * Data Council shared selection store (Stage B2).
 *
 * The Partnership dashboard's vendor/pipeline/selection state used to live in
 * `PartnershipHub` local `useState`. Once the tabs become `?tool=` previews in
 * the launcher, that state must survive navigation between tools without
 * remount loss — so it is lifted here (repo convention: `lib/stores/*`).
 *
 * Verdict-boundary rule: `applyRemediation` bumps the score (the agent's
 * effect) but derives status DETERMINISTICALLY via `bandPartnershipStatus` —
 * never hard-set in the UI.
 */

interface DataCouncilStore {
  vendors: VendorData[]
  selectedVendorId: string
  pipelineVendorIds: Set<string>
  selectedFunnelVendorId: string | null
  setSelectedVendorId: (id: string) => void
  setSelectedFunnelVendorId: (id: string | null) => void
  addToPipeline: (id: string) => void
  removeFromPipeline: (id: string) => void
  /** Applies a remediation score bump and re-bands status deterministically. */
  applyRemediation: (id: string) => void
}

const DEFAULT_PIPELINE = new Set(['2', '3', '4', '7', '8', '9', '10', '11'])

export const useDataCouncilStore = create<DataCouncilStore>((set) => ({
  vendors: VENDORS,
  selectedVendorId: VENDORS[0]?.id ?? '',
  pipelineVendorIds: DEFAULT_PIPELINE,
  selectedFunnelVendorId: null,

  setSelectedVendorId: (id) => set({ selectedVendorId: id }),

  setSelectedFunnelVendorId: (id) => set({ selectedFunnelVendorId: id }),

  addToPipeline: (id) =>
    set((s) => {
      const next = new Set(s.pipelineVendorIds)
      next.add(id)
      return { pipelineVendorIds: next }
    }),

  removeFromPipeline: (id) =>
    set((s) => {
      const next = new Set(s.pipelineVendorIds)
      next.delete(id)
      return {
        pipelineVendorIds: next,
        selectedFunnelVendorId:
          s.selectedFunnelVendorId === id ? null : s.selectedFunnelVendorId,
      }
    }),

  applyRemediation: (id) =>
    set((s) => ({
      vendors: s.vendors.map((v) => {
        if (v.id !== id) return v
        const score = Math.min(100, v.score + 5)
        return { ...v, score, status: bandPartnershipStatus(score) }
      }),
    })),
}))
