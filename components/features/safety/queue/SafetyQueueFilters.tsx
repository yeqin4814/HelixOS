"use client"

import { cn } from "@/lib/utils"
import { type SafetySignalDisplayState } from "../types"

interface SafetyQueueFiltersProps {
  stateFilter?: SafetySignalDisplayState
  productFilter?: string
  onStateChange: (state: SafetySignalDisplayState | undefined) => void
  onProductChange: (product: string | undefined) => void
  products: string[]
}

export function SafetyQueueFilters({
  stateFilter,
  productFilter,
  onStateChange,
  onProductChange,
  products,
}: SafetyQueueFiltersProps) {
  return (
    <div className="mb-4 grid gap-2 sm:grid-cols-3">
      <div className="rounded-[18px] border border-white/8 bg-white/[0.03] px-3 py-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">Product</p>
        <select
          value={productFilter ?? ""}
          onChange={(e) => onProductChange(e.target.value || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-stone-200 outline-none"
        >
          <option value="">All monitored</option>
          {products.map((p) => (
            <option key={p} value={p} className="bg-stone-900">
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-[18px] border border-white/8 bg-white/[0.03] px-3 py-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">Review Stage</p>
        <select
          value={stateFilter ?? ""}
          onChange={(e) => onStateChange((e.target.value as SafetySignalDisplayState) || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-stone-200 outline-none"
        >
          <option value="">All stages</option>
          <option value="candidate" className="bg-stone-900">Detected</option>
          <option value="in_review" className="bg-stone-900">Under Review</option>
          <option value="monitor" className="bg-stone-900">Monitoring</option>
          <option value="confirmed" className="bg-stone-900">Validated</option>
          <option value="closed" className="bg-stone-900">Closed</option>
        </select>
      </div>

      <div className="rounded-[18px] border border-white/8 bg-white/[0.03] px-3 py-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">Source</p>
        <p className={cn("mt-1 text-sm font-semibold", "text-stone-200")}>Latest version</p>
      </div>
    </div>
  )
}
