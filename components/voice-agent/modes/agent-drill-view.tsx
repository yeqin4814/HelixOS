"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
    ArrowLeft, ChevronRight, CheckCircle2, AlertTriangle, Clock,
    BarChart3, Shield, Activity, Store, Lock, Layers, BrainCircuit,
    TrendingUp, Users, Gauge, Zap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater } from "../voice-agent-context"
import { PLATFORM_AGENTS, type PlatformAgent } from "../context-router"

/**
 * AgentDrillView — Drill-down into a specific platform agent's domain.
 *
 * Shows the agent's sub-agents status, key metrics, and quick actions.
 * When no agent is selected, shows the full agent roster.
 *
 * This is the CDO's way of "commanding" individual agents — not a chat,
 * but a structured operational view.
 */

const AGENT_ICON_MAP: Record<string, React.ElementType> = {
    quality: Activity,
    policy: Shield,
    kpi: BarChart3,
    brokerage: Store,
    access: Lock,
    semantic: Layers,
    team: Users,
}

// Mock sub-agent status data
const MOCK_SUB_STATUS: Record<string, { name: string; status: "active" | "idle" | "warning"; lastAction: string; tasks: number }[]> = {
    quality: [
        { name: "Watchman", status: "active", lastAction: "Freshness scan completed", tasks: 12 },
        { name: "Auditor", status: "active", lastAction: "Running validation rules", tasks: 8 },
        { name: "Investigator", status: "warning", lastAction: "Anomaly detected in Claims", tasks: 3 },
        { name: "Diagnostician", status: "idle", lastAction: "Awaiting Investigator output", tasks: 0 },
        { name: "Governor", status: "active", lastAction: "Routing notifications", tasks: 5 },
    ],
    policy: [
        { name: "Sentinel", status: "active", lastAction: "Compliance scan: 96% coverage", tasks: 4 },
        { name: "Codifier", status: "idle", lastAction: "No pending translations", tasks: 0 },
        { name: "Enforcer", status: "active", lastAction: "Blocking unmasked PII write", tasks: 2 },
        { name: "Arbiter", status: "idle", lastAction: "Impact sim complete", tasks: 0 },
        { name: "Steward", status: "warning", lastAction: "3 policies in review window", tasks: 3 },
    ],
    kpi: [
        { name: "Analyst", status: "active", lastAction: "Daily KPI compute", tasks: 8 },
        { name: "Forecaster", status: "active", lastAction: "Q2 SLA projection", tasks: 2 },
        { name: "Alerter", status: "warning", lastAction: "SLA breach threshold", tasks: 1 },
        { name: "Narrator", status: "active", lastAction: "Executive summary drafted", tasks: 1 },
        { name: "Optimizer", status: "idle", lastAction: "Awaiting metric review", tasks: 0 },
    ],
    brokerage: [
        { name: "Shopper", status: "active", lastAction: "3 new intent matches", tasks: 6 },
        { name: "Broker", status: "active", lastAction: "DUA negotiation in progress", tasks: 2 },
        { name: "In-Situ Analyst", status: "idle", lastAction: "Sandbox available", tasks: 0 },
        { name: "Guardian", status: "active", lastAction: "Masking enforced on preview", tasks: 4 },
        { name: "Curator", status: "active", lastAction: "Tagging new assets", tasks: 7 },
    ],
    access: [
        { name: "Gatekeeper", status: "active", lastAction: "2 requests auto-approved", tasks: 5 },
        { name: "Provisioner", status: "active", lastAction: "Snowflake sync complete", tasks: 3 },
        { name: "Reviewer", status: "warning", lastAction: "Quarterly review overdue", tasks: 1 },
        { name: "Auditor", status: "active", lastAction: "SoD violation flagged", tasks: 2 },
        { name: "Revoker", status: "idle", lastAction: "No pending revocations", tasks: 0 },
    ],
    semantic: [
        { name: "Modeling", status: "active", lastAction: "HDO ontology sync", tasks: 3 },
        { name: "Context", status: "active", lastAction: "Workspace guides updated", tasks: 2 },
        { name: "Memory", status: "active", lastAction: "LTM consolidation", tasks: 4 },
        { name: "Retrieval", status: "active", lastAction: "Semantic-transactional join", tasks: 6 },
        { name: "Compliance", status: "active", lastAction: "CDISC mapping check", tasks: 1 },
    ],
    team: [
        { name: "Decomposer", status: "active", lastAction: "Planning multi-agent DAG", tasks: 2 },
        { name: "Delegator", status: "active", lastAction: "Syncing Quality & Policy", tasks: 1 },
        { name: "Synthesizer", status: "idle", lastAction: "Waiting for task completion", tasks: 0 },
    ],
}

const STATUS_INDICATOR = {
    active: { color: "bg-emerald-500", label: "Active", textColor: "text-emerald-500" },
    idle: { color: "bg-muted-foreground/30", label: "Idle", textColor: "text-muted-foreground" },
    warning: { color: "bg-amber-500", label: "Warning", textColor: "text-amber-500" },
}

/** Agent Card for the roster view */
function AgentRosterCard({ agent, index }: { agent: PlatformAgent; index: number }) {
    const { drillIntoAgent } = useCDOTheater()
    const Icon = (AGENT_ICON_MAP[agent.id] || BrainCircuit) as any
    const subs = MOCK_SUB_STATUS[agent.id] || []
    const activeCount = subs.filter(s => s.status === "active").length
    const warningCount = subs.filter(s => s.status === "warning").length
    const totalTasks = subs.reduce((sum, s) => sum + s.tasks, 0)

    return (
        <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            onClick={() => drillIntoAgent(agent.id)}
            className={cn(
                "group p-5 rounded-2xl bg-card border border-border text-left transition-all",
                "hover:shadow-lg hover:border-border",
                `hover:shadow-${agent.color}-500/5`
            )}
        >
            <div className="flex items-start gap-4">
                <div className={cn(
                    "h-11 w-11 rounded-xl flex items-center justify-center shrink-0 shadow-lg transition-transform group-hover:scale-105",
                    `bg-${agent.color}-500 shadow-${agent.color}-500/30`
                )}>
                    <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-heading font-black tracking-tight text-foreground">
                        {agent.name}
                    </h4>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">
                        {agent.domain}
                    </p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 font-medium">
                        {agent.description}
                    </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-foreground transition-colors shrink-0 mt-1" />
            </div>

            {/* Quick Status Bar */}
            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/50">
                <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[9px] font-bold text-muted-foreground">{activeCount} Active</span>
                </div>
                {warningCount > 0 && (
                    <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        <span className="text-[9px] font-bold text-amber-500">{warningCount} Warning</span>
                    </div>
                )}
                <div className="flex items-center gap-1.5 ml-auto">
                    <Gauge className="h-3 w-3 text-muted-foreground/40" />
                    <span className="text-[9px] font-bold text-muted-foreground">{totalTasks} tasks</span>
                </div>
            </div>
        </motion.button>
    )
}

import { QualityDrill } from "./agent-drills/quality-drill"
import { KPIDrill } from "./agent-drills/kpi-drill"
import { PolicyDrill } from "./agent-drills/policy-drill"
import { SemanticDrill } from "./agent-drills/semantic-drill"
import { BrokerageDrill } from "./agent-drills/brokerage-drill"
import { AccessDrill } from "./agent-drills/access-drill"
import { TeamDrill } from "./agent-drills/team-drill"

/** Detailed view when a specific agent is selected */
function AgentDetailPanel({ agent }: { agent: PlatformAgent }) {
    const { drillIntoAgent, drillData } = useCDOTheater()
    const Icon = (AGENT_ICON_MAP[agent.id] || BrainCircuit) as any
    const subs = MOCK_SUB_STATUS[agent.id] || []

    return (
        <div className="flex flex-col gap-6">
            {/* Back + Agent Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => drillIntoAgent(null)}
                        className="h-8 w-8 rounded-lg bg-muted/40 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className={cn(
                        "h-11 w-11 rounded-xl flex items-center justify-center shadow-lg",
                        `bg-${agent.color}-500 shadow-${agent.color}-500/30`
                    )}>
                        <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-heading font-black tracking-tight text-foreground">{agent.name}</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">{agent.domain}</p>
                    </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black tracking-widest text-emerald-500 uppercase">Synchronized</span>
                  <span className="text-[9px] text-muted-foreground/40 font-mono italic">Last sync: 12s ago</span>
                </div>
            </div>

            {/* Specialized Intelligence Theater */}
            <div className="flex flex-col gap-3">
              {agent.id === 'quality' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Observability Intelligence</h4>
                  <QualityDrill data={drillData} />
                </>
              )}
              {agent.id === 'kpi' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Performance Intelligence</h4>
                  <KPIDrill data={drillData} />
                </>
              )}
              {agent.id === 'policy' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Compliance Intelligence</h4>
                  <PolicyDrill data={drillData} />
                </>
              )}
              {agent.id === 'semantic' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Cognitive Intelligence</h4>
                  <SemanticDrill data={drillData} />
                </>
              )}
              {agent.id === 'brokerage' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Discovery Intelligence</h4>
                  <BrokerageDrill data={drillData} />
                </>
              )}
              {agent.id === 'access' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Identity Intelligence</h4>
                  <AccessDrill data={drillData} />
                </>
              )}
              {agent.id === 'team' && (
                <>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Collaboration Intelligence</h4>
                  <TeamDrill data={drillData} />
                </>
              )}
            </div>

            {/* Sub-Agent Status Grid */}
            <div className="flex flex-col gap-2">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Sub-Agent Status</h4>
                {subs.map((sub, i) => {
                    const status = STATUS_INDICATOR[sub.status]
                    return (
                        <motion.div
                            key={sub.name}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.06 }}
                            className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:bg-muted/20 transition-colors"
                        >
                            <div className="flex items-center gap-2 w-28 shrink-0">
                                <div className={cn("h-2 w-2 rounded-full", status.color, sub.status === "active" && "animate-pulse")} />
                                <span className="text-xs font-bold text-foreground">{sub.name}</span>
                            </div>
                            <span className="flex-1 text-[11px] text-muted-foreground font-medium truncate">{sub.lastAction}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <span className={cn("text-[9px] font-bold uppercase tracking-widest", status.textColor)}>{status.label}</span>
                                {sub.tasks > 0 && (
                                    <span className="px-1.5 py-0.5 rounded bg-muted text-[9px] font-bold text-muted-foreground">{sub.tasks}</span>
                                )}
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            {/* Quick Queries */}
            <div className="flex flex-col gap-3">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Ask {agent.name}</h4>
                <div className="grid grid-cols-1 gap-2">
                    {agent.queries.map((q, i) => (
                        <button
                            key={i}
                            className={cn(
                                "p-3 rounded-xl bg-muted/20 border border-border/50 text-xs font-medium text-muted-foreground text-left",
                                `hover:bg-${agent.color}-500/5 hover:border-${agent.color}-500/20 hover:text-foreground`,
                                "transition-all"
                            )}
                        >
                            "{q}"
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export function AgentDrillView() {
    const { activeAgentId, setView } = useCDOTheater()
    const activeAgent = activeAgentId ? PLATFORM_AGENTS.find(a => a.id === activeAgentId) : null

    if (activeAgent) {
        return <AgentDetailPanel agent={activeAgent} />
    }

    return (
        <div className="flex flex-col gap-6">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-4"
            >
                <button
                    onClick={() => setView("briefing")}
                    className="h-8 w-8 rounded-lg bg-muted/40 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all shrink-0"
                    title="Back to Briefing"
                >
                    <ArrowLeft className="h-4 w-4" />
                </button>

                <div className="h-8 w-px bg-border/40 shrink-0" />

                <div>
                    <h3 className="text-lg font-heading font-black tracking-tight text-foreground mb-1">Platform Agents</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                        6 agents · {Object.values(MOCK_SUB_STATUS).flat().filter(s => s.status === "active").length} sub-agents active
                    </p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PLATFORM_AGENTS.map((agent, i) => (
                    <AgentRosterCard key={agent.id} agent={agent} index={i} />
                ))}
            </div>
        </div>
    )
}
