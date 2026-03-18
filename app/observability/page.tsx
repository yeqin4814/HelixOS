"use client"

import { useState } from "react"
import { 
    ActivitySquare, 
    BrainCircuit, 
    Terminal, 
    Network, 
    Shield, 
    Gauge, 
    FlaskConical, 
    Coins, 
    CheckCircle2, 
    ShieldAlert, 
    RefreshCcw,
    LayoutDashboard,
    Database,
    Zap
} from "lucide-react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

// Data Observability Components
import { MetricStream } from "@/components/domain/operations/observability/metric-stream"
import { CleansingQueue } from "@/components/domain/operations/observability/cleansing-queue"
import { HealthScorecard } from "@/components/domain/operations/observability/health-scorecard"

// AI Observability Components
import { TraceList } from "@/components/domain/operations/ai-observatory/trace-list"
import { EvaluationEngine } from "@/components/domain/operations/ai-observatory/evaluation-engine"
import { PromptOptimizer } from "@/components/domain/operations/ai-observatory/prompt-optimizer"
import { SystemGuardrails } from "@/components/domain/operations/ai-observatory/system-guardrails"
import { CostAccounting } from "@/components/domain/operations/ai-observatory/cost-accounting"
import { AgentFleetMap } from "@/components/domain/operations/ai-observatory/agent-fleet-map"
import { ConnectorMonitoring } from "@/components/domain/operations/ai-observatory/connector-monitoring"

import { PageHeader } from "@/components/ui/page-header"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"

type ViewMode = "data" | "ai"
type AITab = "traces" | "fleet" | "connectors" | "guardrails" | "evals" | "prompts" | "cost"

export default function ObservabilityPage() {
    const [viewMode, setViewMode] = useState<ViewMode>("data")
    const [activeAITab, setActiveAITab] = useState<AITab>("traces")
    const { showToast } = useToast()

    const handleRefresh = () => {
        showToast({ 
            title: "Telemetry Refreshed", 
            description: `All ${viewMode === 'ai' ? 'agent reasoning' : 'data health'} signals re-synchronized.`, 
            type: "success" 
        })
    }

    return (
        <div className="flex flex-col h-screen max-h-[calc(100vh-4rem)] p-4 md:p-8 overflow-hidden bg-background relative animate-in fade-in duration-700">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] -mr-64 -mt-64 pointer-events-none" />
            
            <PageHeader
                title="Mission"
                secondaryTitle="Control"
                description={viewMode === 'data' 
                    ? "Continuous surveillance of data health, quality thresholds, and automated cleansing orchestration." 
                    : "Real-time monitoring of agent reasoning traces, fleet health, and cross-connector telemetry."}
                badge="Observability Suite"
                badgeVariant={viewMode === 'ai' ? 'violet' : 'indigo'}
                icon={viewMode === 'ai' ? BrainCircuit : ActivitySquare}
                className="pb-0"
                size="compact"
            >
                <div className="flex items-center gap-4">
                    {/* Perspective Switcher */}
                    <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-xl border border-black/5 dark:border-white/5">
                        <button
                            onClick={() => setViewMode("data")}
                            className={cn(
                                "flex items-center gap-2 px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === "data" 
                                    ? "bg-background shadow-premium text-indigo-500 border border-indigo-500/20" 
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Database className="h-3 w-3" />
                            Data Health
                        </button>
                        <button
                            onClick={() => setViewMode("ai")}
                            className={cn(
                                "flex items-center gap-2 px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === "ai" 
                                    ? "bg-background shadow-premium text-violet-500 border border-violet-500/20" 
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <BrainCircuit className="h-3 w-3" />
                            AI Reasoning
                        </button>
                    </div>

                    <Link href="/observability/nexus-benchmark">
                        <Button variant="outline" size="sm" className="h-10 px-4 gap-2 rounded-xl group border-violet-500/20 text-violet-500 hover:bg-violet-500/10 transition-all">
                            <Gauge className="h-4 w-4 transition-transform group-hover:scale-110" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Benchmark</span>
                        </Button>
                    </Link>

                    <Button variant="outline" size="sm" className="h-10 px-4 gap-2 rounded-xl group" onClick={handleRefresh}>
                        <RefreshCcw className="h-4 w-4 group-active:rotate-180 transition-transform duration-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Sync</span>
                    </Button>
                </div>
            </PageHeader>

            {/* Sub-Header Metrics & Tabs */}
            <div className="flex flex-col gap-6 mt-6 flex-1 min-h-0">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    {/* View Specific Sub-Navigation */}
                    {viewMode === "ai" ? (
                        <div className="flex items-center gap-6 border-b border-border/50 overflow-x-auto no-scrollbar pb-px h-12">
                            {[
                                { id: "traces", label: "Traces", icon: Terminal },
                                { id: "fleet", label: "Fleet", icon: Network },
                                { id: "connectors", label: "MCP", icon: ActivitySquare },
                                { id: "guardrails", label: "Guard", icon: Shield },
                                { id: "evals", label: "Evals", icon: Gauge },
                                { id: "prompts", label: "Prompts", icon: FlaskConical },
                                { id: "cost", label: "Costs", icon: Coins },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveAITab(tab.id as AITab)}
                                    className={cn(
                                        "pb-3 text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap flex items-center gap-2.5 group",
                                        activeAITab === tab.id
                                            ? "text-violet-500"
                                            : "text-muted-foreground/60 hover:text-foreground"
                                    )}
                                >
                                    <tab.icon className={cn("h-3.5 w-3.5 transition-transform group-hover:scale-110", activeAITab === tab.id ? "text-violet-500" : "text-muted-foreground/40")} />
                                    {tab.label}
                                    {activeAITab === tab.id && (
                                        <motion.div
                                            layoutId="activeAITab"
                                            className="absolute bottom-0 left-0 right-0 h-[2px] bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)] rounded-full"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <div className="px-4 py-1.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-500/20 text-[10px] font-black uppercase tracking-widest shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                                Live Pipeline Monitoring
                            </div>
                        </div>
                    )}

                    {/* Integrated Quick-Look Metrics */}
                    <div className="flex gap-3">
                        {viewMode === 'data' ? (
                            <>
                                <MiniMetric icon={AlertCircle} value="3" label="Breaches" color="rose" />
                                <MiniMetric icon={CheckCircle2} value="98.4%" label="Health" color="emerald" />
                            </>
                        ) : (
                            <>
                                <MiniMetric icon={Terminal} value="12.4k" label="Traces" color="indigo" />
                                <MiniMetric icon={ShieldAlert} value="3" label="Risk" color="rose" />
                            </>
                        )}
                    </div>
                </div>

                {/* Main Workspace Transition Area */}
                <div className="flex-1 min-h-0 relative">
                    <AnimatePresence mode="wait">
                        {viewMode === "data" ? (
                            <motion.div
                                key="data-view"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.4, ease: "circOut" }}
                                className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full overflow-hidden"
                            >
                                <div className="col-span-2 flex flex-col gap-6 overflow-hidden pr-2">
                                    <div className="flex-1 overflow-hidden min-h-0">
                                        <MetricStream />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-6 overflow-hidden pl-2 border-l border-border h-full">
                                    <div className="flex-1 overflow-hidden min-h-0">
                                        <HealthScorecard />
                                    </div>
                                    <div className="flex-1 overflow-hidden min-h-0">
                                        <CleansingQueue />
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="ai-view"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.4, ease: "circOut" }}
                                className="h-full overflow-hidden bg-card/40 border border-border rounded-2xl backdrop-blur-xl flex flex-col"
                            >
                                <div className="flex-1 overflow-hidden flex flex-col">
                                    {activeAITab === "traces" && <TraceList />}
                                    {activeAITab === "fleet" && <AgentFleetMap />}
                                    {activeAITab === "connectors" && <ConnectorMonitoring />}
                                    {activeAITab === "guardrails" && <SystemGuardrails />}
                                    {activeAITab === "evals" && <EvaluationEngine />}
                                    {activeAITab === "prompts" && <PromptOptimizer />}
                                    {activeAITab === "cost" && <CostAccounting />}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

function MiniMetric({ icon: Icon, value, label, color }: { icon: any, value: string, label: string, color: "indigo" | "emerald" | "rose" }) {
    const colorMap = {
        indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20 shadow-indigo-500/5",
        emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/5",
        rose: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20 shadow-rose-500/5",
    }
    return (
        <div className={cn("flex items-center gap-4 px-5 py-2.5 rounded-2xl border backdrop-blur-md transition-all hover:scale-105 shadow-sm group", colorMap[color])}>
            <Icon className="h-4 w-4 opacity-70 group-hover:scale-110 transition-transform" />
            <div className="flex flex-col leading-none">
                <span className="text-base font-black tabular-nums tracking-tighter">{value}</span>
                <span className="text-[9px] font-black uppercase tracking-widest opacity-60 mt-1">{label}</span>
            </div>
        </div>
    )
}

function AlertCircle(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12" y1="16" y2="16" />
        </svg>
    )
}
