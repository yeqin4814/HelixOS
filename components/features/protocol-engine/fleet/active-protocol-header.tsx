"use client"

import * as React from "react"
import { ChevronRight, FolderTree, Layers } from "lucide-react"
import type { ActiveProtocolContext } from "@helix/protocol"
import { LIFECYCLE_LABELS, STUDY_PHASE_LABELS } from "@helix/protocol"
import { Badge } from "@/components/atomic/badge"

/**
 * Breadcrumb header shown above every protocol-scoped tool once a protocol is
 * selected from the fleet: Therapeutic Area › Program › Protocol, with a way
 * back to the fleet. Makes the active-protocol context unambiguous.
 */
export function ActiveProtocolHeader({
    context,
    onBack,
}: {
    context: ActiveProtocolContext
    onBack: () => void
}): React.JSX.Element {
    const { therapeuticArea, program, protocol } = context
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 dark:border-slate-700 dark:bg-slate-900/40">
            <nav
                aria-label="Active protocol"
                className="flex min-w-0 flex-wrap items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400"
            >
                <span>{therapeuticArea.name}</span>
                <ChevronRight className="h-3 w-3 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                <span className="font-mono text-indigo-600 dark:text-indigo-300">
                    {program.compoundCode}
                </span>
                <ChevronRight className="h-3 w-3 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                    {protocol.studyCode}
                </span>
                <Badge variant="outline" className="ml-1 text-[10px] text-slate-500">
                    {STUDY_PHASE_LABELS[protocol.phase]}
                </Badge>
                <Badge variant="outline" className="text-[10px] text-slate-500">
                    {LIFECYCLE_LABELS[protocol.lifecycle]}
                </Badge>
            </nav>
            <button
                type="button"
                onClick={onBack}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
                <FolderTree className="h-3 w-3" aria-hidden="true" />
                Program fleet
            </button>
        </div>
    )
}

/**
 * Shown when a protocol-scoped tool is opened without an active protocol
 * (e.g. a tool selected from the module menu before drilling into the fleet).
 */
export function NoProtocolSelected({
    onOpenFleet,
}: {
    onOpenFleet: () => void
}): React.JSX.Element {
    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/30">
            <Layers className="h-6 w-6 text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    No protocol selected
                </p>
                <p className="mt-1 text-[13px] text-slate-400 dark:text-slate-500">
                    Pick a protocol from the program fleet to open it here.
                </p>
            </div>
            <button
                type="button"
                onClick={onOpenFleet}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
                <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
                Open program fleet
            </button>
        </div>
    )
}
