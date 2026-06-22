"use client"

import * as React from "react"
import { AlertTriangle, Clock, GitBranch, Lock, ShieldCheck, Target } from "lucide-react"
import type {
    AgentId,
    MissionBranchSummary,
    ProtocolKpis,
    SwarmAgentState,
    SwarmAgentStatus,
} from "@helix/protocol"
import { LIFECYCLE_LABELS } from "@helix/protocol"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { useMissionControl } from "./use-mission-control"
import type { MissionControlService } from "./mission-service"

const AGENT_LABELS: Record<AgentId, string> = {
    "perception-agent": "Perception",
    "authoring-agent": "Authoring",
    "statistician-agent": "Statistician",
    "compliance-agent": "Compliance",
    human: "Human",
}

const STATE_DOT: Record<SwarmAgentState, string> = {
    idle: "bg-slate-300 dark:bg-slate-600",
    running: "bg-emerald-500 animate-pulse motion-reduce:animate-none",
    paused: "bg-amber-500",
    blocked: "bg-rose-500",
}

const STATE_LABEL: Record<SwarmAgentState, string> = {
    idle: "Idle",
    running: "Running",
    paused: "Paused",
    blocked: "Blocked",
}

/* -------------------------------------------------------------------------- */

function KpiCard({
    label,
    value,
    sub,
    icon: Icon,
    accent,
}: {
    label: string
    value: string
    sub: string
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
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {value}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">{sub}</p>
        </div>
    )
}

function KpiGrid({ kpis, openGateCount }: { kpis: ProtocolKpis; openGateCount: number }) {
    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
                label="Median draft time"
                value={`${kpis.draftHours}h`}
                sub="target < 4h"
                icon={Clock}
                accent="text-sky-500"
            />
            <KpiCard
                label="First-pass review"
                value={`${kpis.firstPassRatePct}%`}
                sub="zero core restructuring"
                icon={Target}
                accent="text-indigo-500"
            />
            <KpiCard
                label="Audit coverage"
                value={`${kpis.auditCoveragePct}%`}
                sub="blocks with attribution"
                icon={ShieldCheck}
                accent="text-emerald-500"
            />
            <KpiCard
                label="Open HITL gates"
                value={String(openGateCount)}
                sub={`${kpis.activeProtocols} active protocols`}
                icon={AlertTriangle}
                accent={openGateCount > 0 ? "text-amber-500" : "text-slate-400"}
            />
        </div>
    )
}

function SwarmCard({ swarm }: { swarm: SwarmAgentStatus[] }) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/40">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Agent swarm
            </h3>
            <ul className="space-y-2.5">
                {swarm.map((agent) => (
                    <li key={agent.agentId} className="flex items-center gap-3">
                        <span
                            className={cn("h-2 w-2 shrink-0 rounded-full", STATE_DOT[agent.state])}
                            aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                            <p className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                                    {AGENT_LABELS[agent.agentId]}
                                </span>
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                                    {STATE_LABEL[agent.state]}
                                </span>
                            </p>
                            <p className="truncate text-[12px] text-slate-500 dark:text-slate-400">
                                {agent.activity}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}

function BranchCard({ branches }: { branches: MissionBranchSummary[] }) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/40">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Branches
            </h3>
            <ul className="space-y-2">
                {branches.map((branch) => (
                    <li
                        key={branch.name}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-3 py-2 dark:border-slate-700"
                    >
                        <div className="flex min-w-0 items-center gap-1.5">
                            <GitBranch className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            <span className="truncate text-[13px] font-medium text-slate-800 dark:text-slate-100">
                                {branch.name}
                            </span>
                            {branch.isProtected && (
                                <Lock className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                            )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            {branch.aheadBy > 0 && (
                                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                    +{branch.aheadBy}
                                </span>
                            )}
                            <Badge variant="outline" className="text-[10px] text-slate-500">
                                {LIFECYCLE_LABELS[branch.lifecycle]}
                            </Badge>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export function MissionControl({
    protocolId,
    service,
}: {
    protocolId?: string
    service?: MissionControlService
}) {
    const { snapshot, isLoading } = useMissionControl(protocolId, service)

    if (isLoading || !snapshot) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-slate-400">
                Loading mission control…
            </div>
        )
    }

    return (
        <div className="w-full space-y-4">
            <div>
                <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {snapshot.protocolTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mission control — KPIs, agent swarm, and branch status
                </p>
            </div>

            <KpiGrid kpis={snapshot.kpis} openGateCount={snapshot.openGateCount} />

            <div className="grid gap-3 lg:grid-cols-2">
                <SwarmCard swarm={snapshot.swarm} />
                <BranchCard branches={snapshot.branches} />
            </div>
        </div>
    )
}

export default MissionControl
