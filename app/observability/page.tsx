"use client"

import React from "react"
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
    Zap,
    Activity
} from "lucide-react"
import Link from "next/link"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { KPICard } from "@/components/features/kpi-card"

// Data Observability Components
import { MetricStream } from "@/components/features/operations/observability/metric-stream"
import { CleansingQueue } from "@/components/features/operations/observability/cleansing-queue"
import { HealthScorecard } from "@/components/features/operations/observability/health-scorecard"

// AI Observability Components
import { TraceList } from "@/components/features/operations/ai-observatory/trace-list"
import { EvaluationEngine } from "@/components/features/operations/ai-observatory/evaluation-engine"
import { PromptOptimizer } from "@/components/features/operations/ai-observatory/prompt-optimizer"
import { SystemGuardrails } from "@/components/features/operations/ai-observatory/system-guardrails"
import { CostAccounting } from "@/components/features/operations/ai-observatory/cost-accounting"
import { AgentFleetMap } from "@/components/features/operations/ai-observatory/agent-fleet-map"
import { ConnectorMonitoring } from "@/components/features/operations/ai-observatory/connector-monitoring"

import { PageHeader } from "@/components/atomic/page-header"
import { Button } from "@/components/atomic/button"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

type ViewMode = "data" | "ai"
type AITab = "traces" | "fleet" | "connectors" | "guardrails" | "evals" | "prompts" | "cost"

export default function ObservabilityPage() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()

    const viewMode = (searchParams.get('tab') ?? 'data') as ViewMode
    const activeAITab = (searchParams.get('aiTab') ?? 'traces') as AITab
    const { feedback, setSuccess } = useFeedback()

    function setViewMode(newTab: ViewMode) {
        const params = new URLSearchParams(searchParams.toString())
        params.set('tab', newTab)
        router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    }

    function setActiveAITab(newTab: AITab) {
        const params = new URLSearchParams(searchParams.toString())
        params.set('aiTab', newTab)
        router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    }

    const perspectives = [
        { id: "data", label: "Data Health", icon: Database },
        { id: "ai", label: "AI Reasoning", icon: BrainCircuit },
    ]

    const handleRefresh = () => {
        setSuccess(`All ${viewMode === 'ai' ? 'agent reasoning' : 'data health'} signals re-synchronized.`)
    }

    return (
        <div className="flex flex-col h-screen max-h-[calc(100vh-4rem)] p-4 md:p-8 overflow-y-auto bg-background relative animate-in fade-in duration-700">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] -mr-64 -mt-64 pointer-events-none" />
            
            <PageHeader
                title="Observability"
                secondaryTitle="Suite"
                description={viewMode === 'data' 
                    ? "Continuous surveillance of data health, quality thresholds, and automated cleansing orchestration." 
                    : "Real-time monitoring of agent reasoning traces, fleet health, and cross-connector telemetry."}
                badge="Data & AI"
                badgeVariant={viewMode === 'ai' ? 'violet' : 'indigo'}
                icon={viewMode === 'ai' ? BrainCircuit : ActivitySquare}
                className="pb-0"
                size="compact"
            >
                <div className="flex items-center gap-4">
                    {/* Perspective Switcher */}
                    <div className="flex justify-center mb-4">
                        <nav className="inline-flex p-1.5 rounded-[1.5rem] glass-premium border-white/50 dark:border-white/10 shadow-premium">
                            {perspectives.map((p) => (
                                <button
                                    key={p.id}
                                    onClick={() => setViewMode(p.id as ViewMode)}
                                    className={cn(
                                        "relative px-8 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 overflow-hidden",
                                        viewMode === p.id 
                                            ? "text-primary shadow-premium scale-[1.02] -translate-y-0.5" 
                                            : "text-muted-foreground/60 hover:text-foreground hover:scale-105"
                                    )}
                                >
                                    {viewMode === p.id && (
                                        <motion.div
                                            layoutId="perspective-pill"
                                            className="absolute inset-0 bg-primary/10 dark:bg-primary/20"
                                            transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        <p.icon className={cn("h-3.5 w-3.5", viewMode === p.id && "text-primary")} />
                                        {p.label}
                                    </span>
                                </button>
                            ))}
                        </nav>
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
                    <InlineStatus feedback={feedback} />
                </div>
            </PageHeader>

            {/* Global KPI Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-4 mt-6">
                <KPICard
                    title="Active Sessions"
                    value="1,284"
                    trend="+12%"
                    trendUp={true}
                    icon={<Activity className="h-4 w-4" />}
                    index={0}
                />
                <KPICard
                    title="Mean Latency"
                    value="42ms"
                    trend="-18%"
                    trendUp={true}
                    icon={<Zap className="h-4 w-4" />}
                    index={1}
                />
                <KPICard
                    title="Throughput"
                    value="8.4M"
                    trend="+5%"
                    trendUp={true}
                    icon={<Database className="h-4 w-4" />}
                    index={2}
                />
                <KPICard
                    title="Anomalies"
                    value="0"
                    trend="0%"
                    trendUp={true}
                    icon={<ShieldAlert className="h-4 w-4" />}
                    index={3}
                />
            </div>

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
                                className="h-[600px] rounded-[2.5rem] glass-premium p-1.5 border-white/50 dark:border-white/10 shadow-premium overflow-hidden transition-all duration-700"
                            >
                                <div className="h-full overflow-hidden bg-card/20 rounded-[2.25rem] flex flex-col border border-white/20 dark:border-white/5">
                                    <div className="flex-1 overflow-hidden flex flex-col">
                                        {activeAITab === "traces" && <TraceList />}
                                        {activeAITab === "fleet" && <AgentFleetMap />}
                                        {activeAITab === "connectors" && <ConnectorMonitoring />}
                                        {activeAITab === "guardrails" && <SystemGuardrails />}
                                        {activeAITab === "evals" && <EvaluationEngine />}
                                        {activeAITab === "prompts" && <PromptOptimizer />}
                                        {activeAITab === "cost" && <CostAccounting />}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

function MiniMetric({ icon: Icon, value, label, color }: { icon: React.ComponentType<{ className?: string }>, value: string, label: string, color: "indigo" | "emerald" | "rose" }) {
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

function AlertCircle(props: React.SVGProps<SVGSVGElement>) {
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
