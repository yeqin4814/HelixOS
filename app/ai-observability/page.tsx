"use client"

import { useState } from "react"
import {
    BrainCircuit,
    Zap,
    Search,
    BarChart3,
    FlaskConical,
    History,
    Gauge,
    Terminal,
    ChevronRight,
    Play,
    Timer,
    Coins,
    CheckCircle2,
    AlertCircle,
    Cpu,
    ShieldAlert,
    CircleDollarSign,
    Network,
    Server,
    Shield,
    ActivitySquare
} from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { TraceList } from "@/components/domain/operations/ai-observatory/trace-list"
import { EvaluationEngine } from "@/components/domain/operations/ai-observatory/evaluation-engine"
import { PromptOptimizer } from "@/components/domain/operations/ai-observatory/prompt-optimizer"
import { SystemGuardrails } from "@/components/domain/operations/ai-observatory/system-guardrails"
import { CostAccounting } from "@/components/domain/operations/ai-observatory/cost-accounting"
import { AgentFleetMap } from "@/components/domain/operations/ai-observatory/agent-fleet-map"
import { ConnectorMonitoring } from "@/components/domain/operations/ai-observatory/connector-monitoring"
import { Button } from "@/components/ui/button"
import { RefreshCcw } from "lucide-react"
import { useToast } from "@/components/ui/toast"

type AITab = "traces" | "fleet" | "connectors" | "guardrails" | "evals" | "prompts" | "cost"

export default function AIObservabilityPage() {
    const [activeTab, setActiveTab] = useState<AITab>("traces")
    const { showToast } = useToast()

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8 overflow-hidden bg-background relative">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px] -mr-48 -mt-48 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px] -ml-24 -mb-24 pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between mb-8 relative z-10">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tighter flex items-center gap-4 text-foreground">
                        <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl shadow-xl shadow-indigo-500/20 border border-white/10">
                            <BrainCircuit className="h-8 w-8 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="leading-none">AI Observability</span>
                            <span className="text-[10px] uppercase tracking-[0.4em] text-indigo-500 font-bold mt-1">Intelligence Mission Control</span>
                        </div>
                    </h1>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                    <Button variant="outline" size="sm" className="bg-background/20 backdrop-blur-xl border-border/50 text-[10px] font-black uppercase tracking-widest h-10 px-6 gap-2 rounded-xl" onClick={() => {
                        showToast({ title: "Telemetry Refreshed", description: "All agent signals and trace data re-synchronized.", type: "success" })
                        // In a real app we'd fetch data here
                    }}>
                        <RefreshCcw className="h-3.5 w-3.5" />
                        Refresh Telemetry
                    </Button>

                    {/* Rollup Metrics */}
                    <div className="flex gap-4">
                        <MetricCard
                            icon={Terminal}
                            value="12.4k"
                            label="Total Traces"
                            color="indigo"
                        />
                        <MetricCard
                            icon={CheckCircle2}
                            value="99.2%"
                            label="Safety Rate"
                            color="emerald"
                        />
                        <MetricCard
                            icon={ShieldAlert}
                            value="3"
                            label="Violations"
                            color="rose"
                        />
                        <MetricCard
                            icon={ActivitySquare}
                            value="8/12"
                            label="Connectors"
                            color="indigo"
                        />
                    </div>
                </div>
            </div>

            {/* Combined Tab Navigation */}
            <div className="flex items-center gap-6 mb-6 border-b border-border overflow-x-auto no-scrollbar relative z-10">
                {[
                    { id: "traces", label: "Reasoning Traces", icon: Terminal },
                    { id: "fleet", label: "Agent Fleet", icon: Network },
                    { id: "connectors", label: "Connectors & MCP", icon: ActivitySquare },
                    { id: "guardrails", label: "Guardrails", icon: Shield },
                    { id: "evals", label: "Evaluations", icon: Gauge },
                    { id: "prompts", label: "Prompt Lab", icon: FlaskConical },
                    { id: "cost", label: "Accounting", icon: Coins },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as AITab)}
                        className={cn(
                            "pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap flex items-center gap-2.5",
                            activeTab === tab.id
                                ? "text-primary drop-shadow-[0_0_8px_rgba(99,102,241,0.3)]"
                                : "text-muted-foreground hover:text-foreground transition-colors"
                        )}
                    >
                        <tab.icon className={cn("h-3.5 w-3.5", activeTab === tab.id ? "text-primary" : "text-muted-foreground")} />
                        {tab.label}
                        {activeTab === tab.id && (
                            <motion.div
                                layoutId="activeTabAI"
                                className="absolute bottom-0 left-0 right-0 h-[3px] bg-primary rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                            />
                        )}
                    </button>
                ))}
            </div>

            {/* Dynamic Content Container */}
            <div className="flex-1 overflow-hidden bg-card/40 glass border border-border rounded-[2.5rem] shadow-2xl flex flex-col relative z-10 backdrop-blur-xl">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, scale: 0.99, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.99, y: -10 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="flex-1 overflow-hidden flex flex-col"
                    >
                        {activeTab === "traces" && <TraceList />}
                        {activeTab === "fleet" && <AgentFleetMap />}
                        {activeTab === "connectors" && <ConnectorMonitoring />}
                        {activeTab === "guardrails" && <SystemGuardrails />}
                        {activeTab === "evals" && <EvaluationEngine />}
                        {activeTab === "prompts" && <PromptOptimizer />}
                        {activeTab === "cost" && <CostAccounting />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}

function MetricCard({ icon: Icon, value, label, color }: { icon: any, value: string, label: string, color: "indigo" | "emerald" | "rose" }) {
    const colorMap = {
        indigo: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
        emerald: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        rose: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    }

    return (
        <div className="bg-card/80 glass border border-border rounded-2xl p-4 shadow-sm flex items-center gap-4 min-w-[150px] transition-all hover:scale-[1.02] active:scale-[0.98]">
            <div className={cn("p-2.5 rounded-xl border flex items-center justify-center", colorMap[color])}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <div className="text-xl font-black text-foreground leading-none tracking-tighter">{value}</div>
                <div className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1.5">{label}</div>
            </div>
        </div>
    )
}
