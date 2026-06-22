"use client"

import * as React from "react"
import {
    Activity,
    ArrowRight,
    FlaskConical,
    GitBranch,
    Layers,
    ShieldAlert,
} from "lucide-react"
import type {
    AgentId,
    LifecycleState,
    ProtocolFocus,
    ProtocolSummary,
    StudyPhase,
} from "@helix/protocol"
import {
    computeFleetKpis,
    filterPortfolioByFocus,
    LIFECYCLE_LABELS,
    STUDY_PHASE_LABELS,
} from "@helix/protocol"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { useProgramFleet } from "./use-program-fleet"
import type { ProgramFleetService } from "./fleet-service"

const AGENT_LABELS: Record<AgentId, string> = {
    "perception-agent": "Perception",
    "authoring-agent": "Authoring",
    "statistician-agent": "Statistician",
    "compliance-agent": "Compliance",
    human: "Human",
}

const LIFECYCLE_BADGE: Record<LifecycleState, string> = {
    draft: "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300",
    "in-review":
        "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300",
    approved:
        "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300",
    archived:
        "border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-600",
}

const PHASE_DOT: Record<StudyPhase, string> = {
    preclinical: "bg-slate-400",
    "phase-1": "bg-sky-500",
    "phase-1b": "bg-sky-600",
    "phase-2": "bg-indigo-500",
    "phase-3": "bg-violet-600",
    "phase-4": "bg-fuchsia-600",
}

function KpiCard({
    label,
    value,
    icon: Icon,
    accent,
}: {
    label: string
    value: string
    icon: React.ComponentType<{ className?: string }>
    accent: string
}) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/40">
            <div className="flex items-center gap-2">
                <Icon className={cn("h-4 w-4", accent)} aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    {label}
                </span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                {value}
            </p>
        </div>
    )
}

function ProtocolRow({
    protocol,
    onOpen,
}: {
    protocol: ProtocolSummary
    onOpen: (protocolId: string) => void
}) {
    return (
        <button
            type="button"
            onClick={() => onOpen(protocol.id)}
            className="group flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
        >
            <span
                className={cn(
                    "mt-1 h-2 w-2 shrink-0 rounded-full",
                    PHASE_DOT[protocol.phase],
                )}
                aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                        {protocol.studyCode}
                    </span>
                    <span className="truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                        {protocol.title}
                    </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Badge
                        variant="outline"
                        className="text-[10px] text-slate-500 dark:text-slate-400"
                    >
                        {STUDY_PHASE_LABELS[protocol.phase]}
                    </Badge>
                    <span className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                        {protocol.indication}
                    </span>
                </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {protocol.activeAgents.length > 0 && (
                    <span
                        className="hidden items-center gap-1 text-[10px] text-slate-400 sm:inline-flex dark:text-slate-500"
                        title={protocol.activeAgents
                            .map((a) => AGENT_LABELS[a])
                            .join(", ")}
                    >
                        <Activity
                            className="h-3 w-3 text-emerald-500"
                            aria-hidden="true"
                        />
                        {protocol.activeAgents.length}
                    </span>
                )}
                {protocol.openGateCount > 0 && (
                    <span
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400"
                        title={`${protocol.openGateCount} open HITL gate(s)`}
                    >
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        {protocol.openGateCount}
                    </span>
                )}
                <Badge
                    variant="outline"
                    className={cn(
                        "whitespace-nowrap text-[10px]",
                        LIFECYCLE_BADGE[protocol.lifecycle],
                    )}
                >
                    {LIFECYCLE_LABELS[protocol.lifecycle]}
                </Badge>
                <ArrowRight
                    className="h-4 w-4 text-slate-300 transition-colors group-hover:text-slate-500 dark:text-slate-600 dark:group-hover:text-slate-300"
                    aria-hidden="true"
                />
            </div>
        </button>
    )
}

export function ProgramFleet({
    service,
    onOpenProtocol,
    focus,
}: {
    service?: ProgramFleetService
    onOpenProtocol: (protocolId: string) => void
    focus?: ProtocolFocus
}): React.JSX.Element {
    const { snapshot, isLoading } = useProgramFleet(service)

    if (isLoading || !snapshot) {
        return (
            <div className="rounded-xl border border-slate-200/80 bg-white/60 p-8 text-center text-sm text-slate-400 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-500">
                Loading program fleet…
            </div>
        )
    }

    // Narrow to the user's focus (empty focus ⇒ the whole portfolio) and
    // recompute KPIs from the visible subset so the strip reflects what's shown.
    const therapeuticAreas = focus
        ? filterPortfolioByFocus(snapshot.therapeuticAreas, focus)
        : snapshot.therapeuticAreas
    const kpis = focus
        ? computeFleetKpis(therapeuticAreas)
        : snapshot.kpis

    if (therapeuticAreas.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/30 dark:text-slate-400">
                No programs match your focus. Adjust the focus selector to see more.
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiCard
                    label="Protocols"
                    value={String(kpis.totalProtocols)}
                    icon={Layers}
                    accent="text-indigo-500"
                />
                <KpiCard
                    label="In flight"
                    value={String(kpis.inFlight)}
                    icon={FlaskConical}
                    accent="text-sky-500"
                />
                <KpiCard
                    label="Open gates"
                    value={String(kpis.openGates)}
                    icon={ShieldAlert}
                    accent="text-amber-500"
                />
                <KpiCard
                    label="Active agents"
                    value={String(kpis.activeAgents)}
                    icon={GitBranch}
                    accent="text-emerald-500"
                />
            </div>

            {therapeuticAreas.map((ta) => (
                <section key={ta.id} className="flex flex-col gap-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                        {ta.name}
                    </h3>
                    <div className="flex flex-col gap-3">
                        {ta.programs.map((program) => (
                            <div
                                key={program.id}
                                className="rounded-xl border border-slate-200/80 bg-white/80 dark:border-slate-700 dark:bg-slate-900/40"
                            >
                                <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                                            {program.compoundCode}
                                        </span>
                                        <span className="truncate text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                                            {program.name}
                                        </span>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="shrink-0 text-[10px] text-slate-500"
                                    >
                                        {program.protocols.length} protocol
                                        {program.protocols.length === 1 ? "" : "s"}
                                    </Badge>
                                </div>
                                <div className="p-2">
                                    {program.protocols.map((protocol) => (
                                        <ProtocolRow
                                            key={protocol.id}
                                            protocol={protocol}
                                            onOpen={onOpenProtocol}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    )
}
