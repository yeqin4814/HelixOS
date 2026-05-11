"use client"

import { cn } from "@/lib/utils"
import { type SafetySignalDisplayState } from "../types"

interface SafetyQueueFiltersProps {
  stateFilter?: SafetySignalDisplayState
  productFilter?: string
  eventFilter?: string
  assigneeFilter?: string
  sourcePeriodFilter?: string
  updatedFromImportOnly?: boolean
  onStateChange: (state: SafetySignalDisplayState | undefined) => void
  onProductChange: (product: string | undefined) => void
  onEventChange: (event: string | undefined) => void
  onAssigneeChange: (assignee: string | undefined) => void
  onSourcePeriodChange: (sourcePeriod: string | undefined) => void
  onUpdatedFromImportChange: (updatedOnly: boolean) => void
  products: string[]
  events: string[]
  assignees: string[]
  sourcePeriods: string[]
}

export function SafetyQueueFilters({
  stateFilter,
  productFilter,
  eventFilter,
  assigneeFilter,
  sourcePeriodFilter,
  updatedFromImportOnly,
  onStateChange,
  onProductChange,
  onEventChange,
  onAssigneeChange,
  onSourcePeriodChange,
  onUpdatedFromImportChange,
  products,
  events,
  assignees,
  sourcePeriods,
}: SafetyQueueFiltersProps) {
  return (
    <div className="mb-4 grid gap-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto]">
      <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-3 dark:border-white/8 dark:bg-white/[0.03]">
        <label htmlFor="safety-product-filter" className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Product</label>
        <select
          id="safety-product-filter"
          aria-label="Product"
          value={productFilter ?? ""}
          onChange={(e) => onProductChange(e.target.value || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-800 outline-none dark:text-stone-200"
        >
          <option value="">All monitored</option>
          {products.map((p) => (
            <option key={p} value={p} className="bg-white dark:bg-stone-900">
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-3 dark:border-white/8 dark:bg-white/[0.03]">
        <label htmlFor="safety-event-filter" className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Event term</label>
        <select
          id="safety-event-filter"
          aria-label="Event term"
          value={eventFilter ?? ""}
          onChange={(e) => onEventChange(e.target.value || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-800 outline-none dark:text-stone-200"
        >
          <option value="">All events</option>
          {events.map((event) => (
            <option key={event} value={event} className="bg-white dark:bg-stone-900">
              {event}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-3 dark:border-white/8 dark:bg-white/[0.03]">
        <label htmlFor="safety-stage-filter" className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Review Stage</label>
        <select
          id="safety-stage-filter"
          aria-label="Review Stage"
          value={stateFilter ?? ""}
          onChange={(e) => onStateChange((e.target.value as SafetySignalDisplayState) || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-800 outline-none dark:text-stone-200"
        >
          <option value="">All stages</option>
          <option value="candidate" className="bg-white dark:bg-stone-900">Detected</option>
          <option value="in_review" className="bg-white dark:bg-stone-900">Under Review</option>
          <option value="monitor" className="bg-white dark:bg-stone-900">Monitoring</option>
          <option value="confirmed" className="bg-white dark:bg-stone-900">Validated</option>
          <option value="closed" className="bg-white dark:bg-stone-900">Closed</option>
        </select>
      </div>

      <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-3 dark:border-white/8 dark:bg-white/[0.03]">
        <label htmlFor="safety-assignee-filter" className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Assignee</label>
        <select
          id="safety-assignee-filter"
          aria-label="Assignee"
          value={assigneeFilter ?? ""}
          onChange={(e) => onAssigneeChange(e.target.value || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-800 outline-none dark:text-stone-200"
        >
          <option value="">All owners</option>
          {assignees.map((assignee) => (
            <option key={assignee} value={assignee} className="bg-white dark:bg-stone-900">
              {assignee}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-3 dark:border-white/8 dark:bg-white/[0.03]">
        <label htmlFor="safety-source-period-filter" className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Source period</label>
        <select
          id="safety-source-period-filter"
          aria-label="Source period"
          value={sourcePeriodFilter ?? ""}
          onChange={(e) => onSourcePeriodChange(e.target.value || undefined)}
          className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-800 outline-none dark:text-stone-200"
        >
          <option value="">All source periods</option>
          {sourcePeriods.map((sourcePeriod) => (
            <option key={sourcePeriod} value={sourcePeriod} className="bg-white dark:bg-stone-900">
              {sourcePeriod}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-3 py-3 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Import status</p>
        <button
          type="button"
          aria-label="Updated from import"
          aria-pressed={updatedFromImportOnly}
          onClick={() => onUpdatedFromImportChange(!updatedFromImportOnly)}
          className={cn(
            "mt-2 inline-flex rounded-full border px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] transition",
            updatedFromImportOnly
              ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/12 dark:text-amber-200"
              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300 dark:hover:bg-white/[0.08]",
          )}
        >
          Updated from import
        </button>
      </div>
    </div>
  )
}
