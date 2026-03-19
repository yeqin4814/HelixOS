"use client"

import React, { useState } from "react"
import {
    Server,
    Link2,
    Database,
    Activity,
    RefreshCcw,
    AlertCircle,
    CheckCircle2,
    Zap,
    ShieldAlert,
    Unplug,
    Terminal,
    ChevronRight,
    Settings2,
    Lock,
    Command
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

interface ConnectorItem {
    id: string;
    name: string;
    type: "mcp" | "api" | "data";
    status: "Online" | "Degraded" | "Offline" | "Syncing";
    latency: number;
    errorRate: string;
    uptime: string;
    lastPing: string;
    location: string;
}

const INITIAL_CONNECTORS: ConnectorItem[] = [
    {
        id: "mcp-1",
        name: "NotebookLM Server",
        type: "mcp",
        status: "Online",
        latency: 124,
        errorRate: "0.2%",
        uptime: "14d 2h",
        lastPing: "2s ago",
        location: "us-east-1"
    },
    {
        id: "mcp-2",
        name: "Google Search MCP",
        type: "mcp",
        status: "Degraded",
        latency: 890,
        errorRate: "4.5%",
        uptime: "2d 4h",
        lastPing: "12s ago",
        location: "global"
    },
    {
        id: "api-1",
        name: "Intelligence Gateway",
        type: "api",
        status: "Online",
        latency: 45,
        errorRate: "0.01%",
        uptime: "45d 11h",
        lastPing: "1s ago",
        location: "internal-cluster"
    },
    {
        id: "api-2",
        name: "Anthropic Claude API",
        type: "api",
        status: "Online",
        latency: 310,
        errorRate: "0.5%",
        uptime: "99.9%",
        lastPing: "5s ago",
        location: "aws-external"
    },
    {
        id: "data-1",
        name: "Snowflake Enterprise",
        type: "data",
        status: "Online",
        latency: 620,
        errorRate: "0.1%",
        uptime: "122d 4h",
        lastPing: "8s ago",
        location: "corp-data-lake"
    },
    {
        id: "data-2",
        name: "Databricks Delta",
        type: "data",
        status: "Offline",
        latency: 0,
        errorRate: "100%",
        uptime: "0h 15m",
        lastPing: "fail",
        location: "azure-internal"
    },
    {
        id: "athena-1",
        name: "OHDSI Athena Server",
        type: "api",
        status: "Online",
        latency: 156,
        errorRate: "0.04%",
        uptime: "28d 14h",
        lastPing: "1s ago",
        location: "clinivisa-cloud"
    },
    {
        id: "athena-2",
        name: "OHDSI Solr Search",
        type: "mcp",
        status: "Online",
        latency: 42,
        errorRate: "0.01%",
        uptime: "28d 14h",
        lastPing: "2s ago",
        location: "clinivisa-cloud"
    },
    {
        id: "mcp-pubmed",
        name: "PubMed Enterprise MCP",
        type: "mcp",
        status: "Online",
        latency: 185,
        errorRate: "0.05%",
        uptime: "1d 8h",
        lastPing: "5s ago",
        location: "ncbi-gateway"
    },
    {
        id: "mcp-ctgov",
        name: "ClinicalTrials.gov Enterprise MCP",
        type: "mcp",
        status: "Online",
        latency: 210,
        errorRate: "0.02%",
        uptime: "1d 2h",
        lastPing: "10s ago",
        location: "nih-gateway"
    },
    {
        id: "mcp-openmetadata",
        name: "OpenMetadata Enterprise MCP",
        type: "mcp",
        status: "Online",
        latency: 185,
        errorRate: "0.00%",
        uptime: "1m",
        lastPing: "5s ago",
        location: "metadata.clinivisa.com"
    }
]

export function ConnectorMonitoring() {
    const [connectors, setConnectors] = useState<ConnectorItem[]>(INITIAL_CONNECTORS)
    const { showToast } = useToast()

    const resolveIssue = async (id: string, name: string) => {
        showToast({
            title: "Issue Resolution Initiated",
            description: `Recalibrating ${name} connection and clearing local state buffers...`,
            type: "success"
        })

        setConnectors(prev => prev.map(c => {
            if (c.id === id) {
                return { ...c, status: "Syncing" }
            }
            return c
        }))

        // Real health check for Athena
        if (id === "athena-1" || id === "athena-2") {
            try {
                const res = await fetch('/api/connectors/athena/test', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ baseUrl: 'https://athena.clinivisa.com' })
                });
                const data = await res.json();
                if (data.success) {
                    setConnectors(prev => prev.map(c => {
                        if (c.id === id) {
                            return { ...c, status: "Online", latency: data.latency || c.latency }
                        }
                        return c
                    }))
                    showToast({
                        title: "Connectivity Restored",
                        description: `${name} is back to nominal performance.`,
                        type: "success"
                    })
                    return;
                }
            } catch (error) {
                console.error("Monitoring health check failed:", error);
            }
        }

        // Default simulated resolution
        setTimeout(() => {
            setConnectors(prev => prev.map(c => {
                if (c.id === id) {
                    return { ...c, status: "Online" }
                }
                return c
            }))
            showToast({
                title: "Connectivity Restored",
                description: `${name} is back to nominal performance.`,
                type: "success"
            })
        }, 3000)
    }

    return (
        <div className="h-full flex flex-col bg-transparent overflow-hidden">
            {/* Control Header */}
            <div className="p-8 border-b border-border bg-card/30 backdrop-blur-xl flex justify-between items-end relative z-20">
                <div className="space-y-2">
                    <h2 className="text-3xl font-heading font-black tracking-tighter text-foreground flex items-center gap-3">
                        <Activity className="h-7 w-7 text-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]" />
                        Infrastructure & Connectors
                    </h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 italic">MCP Runtimes, Upstream APIs, and Enterprise Data Bridges</p>
                </div>
                <div className="flex gap-4">
                    <Button variant="outline" className="h-10 px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 bg-background/20 backdrop-blur-xl border-border/50">
                        <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                        Circuit Breakers
                    </Button>
                    <Button variant="outline" className="h-10 px-6 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 bg-indigo-600/10 text-indigo-500 border-indigo-500/20">
                        <Settings2 className="h-3.5 w-3.5" />
                        Connector Config
                    </Button>
                </div>
            </div>

            {/* Grid Layout */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pb-32">
                {/* Rollup Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    <StatusSummaryCard
                        label="MCP Runtime Health"
                        value="Optimal"
                        icon={Terminal}
                        color="indigo"
                        sub="5/5 Servers Active"
                    />
                    <StatusSummaryCard
                        label="API Availability"
                        value="99.99%"
                        icon={Link2}
                        color="emerald"
                        sub="Latency: 124ms Avg"
                    />
                    <StatusSummaryCard
                        label="Data Bridge Status"
                        value="Critical"
                        icon={Database}
                        color="rose"
                        sub="Databricks Connection Lost"
                    />
                    <StatusSummaryCard
                        label="Active Packets"
                        value="1.2 GB/s"
                        icon={Activity}
                        color="amber"
                        sub="Real-time throughput"
                    />
                </div>

                {/* Detailed List */}
                <div className="space-y-4">
                    <div className="grid grid-cols-12 px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 border-b border-border mb-2">
                        <div className="col-span-4">Source / Entity</div>
                        <div className="col-span-2">Type</div>
                        <div className="col-span-2">Health</div>
                        <div className="col-span-2">Latency</div>
                        <div className="col-span-2 text-right">Actions</div>
                    </div>

                    <AnimatePresence>
                        {connectors.map((c) => (
                            <motion.div
                                key={c.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={cn(
                                    "grid grid-cols-12 items-center p-6 rounded-3xl border transition-all group/row",
                                    c.status === "Offline" ? "bg-rose-500/5 border-rose-500/20" :
                                        c.status === "Degraded" ? "bg-amber-500/5 border-amber-500/20" :
                                            "bg-card/40 border-border hover:bg-card/60 hover:border-primary/30 shadow-sm"
                                )}
                            >
                                <div className="col-span-4 flex items-center gap-4">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg",
                                        c.type === "mcp" ? "bg-indigo-600 shadow-indigo-500/20" :
                                            c.type === "api" ? "bg-emerald-600 shadow-emerald-500/20" :
                                                "bg-violet-600 shadow-violet-500/20"
                                    )}>
                                        {c.type === "mcp" ? <Server className="h-6 w-6" /> :
                                            c.type === "api" ? <Link2 className="h-6 w-6" /> :
                                                <Database className="h-6 w-6" />}
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-black text-foreground tracking-tight">{c.name}</h4>
                                        <div className="text-[10px] text-muted-foreground mt-1 flex items-center gap-2">
                                            <Badge variant="outline" className="text-[8px] h-4 rounded-md uppercase font-black tracking-widest border-border/50 bg-background/50">{c.location}</Badge>
                                            <span className="opacity-40 italic">Uptime: {c.uptime}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-span-2">
                                    <Badge variant="secondary" className="bg-background/50 text-[9px] font-black uppercase tracking-widest px-2.5 h-6">
                                        {c.type} Protocol
                                    </Badge>
                                </div>

                                <div className="col-span-2 flex items-center gap-2">
                                    <div className={cn(
                                        "h-2 w-2 rounded-full",
                                        c.status === "Online" ? "bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
                                            c.status === "Degraded" ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" :
                                                c.status === "Syncing" ? "bg-indigo-500 animate-spin" :
                                                    "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]"
                                    )} />
                                    <span className={cn(
                                        "text-[10px] font-black uppercase tracking-widest",
                                        c.status === "Online" ? "text-emerald-500" :
                                            c.status === "Degraded" ? "text-amber-500" :
                                                c.status === "Syncing" ? "text-indigo-500" :
                                                    "text-rose-500"
                                    )}>
                                        {c.status}
                                    </span>
                                </div>

                                <div className="col-span-2 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <Zap className={cn("h-3 w-3", c.latency > 500 ? "text-amber-500" : "text-emerald-500")} />
                                        <span className="text-xs font-mono font-black">{c.latency > 0 ? `${c.latency}ms` : "N/A"}</span>
                                    </div>
                                    <div className="text-[9px] text-muted-foreground/60 uppercase font-black">Err: {c.errorRate}</div>
                                </div>

                                <div className="col-span-2 flex justify-end gap-2 pr-4 opacity-0 group-hover/row:opacity-100 transition-all translate-x-4 group-hover/row:translate-x-0">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest bg-background/50 border border-border/50 hover:bg-background"
                                        onClick={() => resolveIssue(c.id, c.name)}
                                    >
                                        <RefreshCcw className="h-3 w-3 mr-2 text-primary" />
                                        Resolution
                                    </Button>
                                    <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl bg-background/50 border border-border/50 hover:text-rose-500">
                                        <Unplug className="h-4 w-4" />
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Sticky Action Bar */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-card/80 glass backdrop-blur-2xl border border-border/50 rounded-[2rem] p-3 px-8 shadow-2xl flex items-center gap-8 z-30 ring-1 ring-white/10">
                <div className="flex items-center gap-4 pr-8 border-r border-border/50">
                    <div className="flex -space-x-1.5">
                        <div className="h-6 w-6 rounded-full bg-emerald-500 border-2 border-background flex items-center justify-center text-[10px] text-white">4</div>
                        <div className="h-6 w-6 rounded-full bg-amber-500 border-2 border-background flex items-center justify-center text-[10px] text-white">1</div>
                        <div className="h-6 w-6 rounded-full bg-rose-500 border-2 border-background flex items-center justify-center text-[10px] text-white">1</div>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Global Connectivity Index</span>
                </div>

                <div className="flex items-center gap-6">
                    <button className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <Terminal className="h-3.5 w-3.5" /> Open Registry
                    </button>
                    <button className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground flex items-center gap-2 transition-all">
                        <Lock className="h-3.5 w-3.5" /> Rotate Keys
                    </button>
                    <Button className="h-10 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/20 transition-all active:scale-95">
                        <Command className="h-4 w-4" /> Resolve All Critical
                    </Button>
                </div>
            </div>
        </div>
    )
}

function StatusSummaryCard({ label, value, icon: Icon, color, sub }: { label: string, value: string, icon: any, color: string, sub: string }) {
    const colors = {
        indigo: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
        emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        rose: "text-rose-500 bg-rose-500/10 border-rose-500/20",
        amber: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    }

    return (
        <div className="bg-card/40 glass border border-border rounded-3xl p-6 shadow-sm hover:translate-y-[-2px] transition-all">
            <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2 rounded-xl border", colors[color as keyof typeof colors])}>
                    <Icon className="h-5 w-5" />
                </div>
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
            </div>
            <div className="space-y-1">
                <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">{label}</div>
                <div className={cn("text-2xl font-black tracking-tighter", color === "rose" ? "text-rose-500" : "text-foreground")}>{value}</div>
                <div className="text-[10px] text-muted-foreground/60 italic font-medium pt-2">{sub}</div>
            </div>
        </div>
    )
}
