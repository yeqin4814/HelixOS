"use client"

import React, { useState, useEffect } from "react"
import { Shield, ShieldAlert, ShieldCheck, History, RotateCcw, Ban, Sparkles, Activity } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/ui/toast"
import { getAuditTrailAction, vetoAction, revertAction } from "@/lib/actions/governance-actions"

interface AuditLog {
    id: string
    agent: string
    action: string
    intent: string
    status: "Logged" | "Veto Period" | "VETOED" | "REVERTED" | "COMMITTED"
    timestamp?: string
}

export function SafetyDashboard() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const { showToast } = useToast()

    useEffect(() => {
        const fetchLogs = async () => {
            const res = await getAuditTrailAction()
            if (res.success && res.recentActivity) {
                setLogs(res.recentActivity)
            }
        }
        fetchLogs()
    }, [])

    const handleVeto = async (actionId: string) => {
        const res = await vetoAction(actionId, "User veto from Safety Dashboard")
        if (res.success) {
            setLogs(prev => prev.map(log =>
                log.id === actionId ? { ...log, status: "VETOED" } : log
            ))
            showToast({
                title: "Action Vetoed",
                description: `Agentic action ${actionId} has been blocked.`,
                type: "info"
            })
        }
    }

    const handleRevert = async (actionId: string) => {
        const res = await revertAction(actionId)
        if (res.success) {
            setLogs(prev => prev.map(log =>
                log.id === actionId ? { ...log, status: "REVERTED" } : log
            ))
            showToast({
                title: "Action Reverted",
                description: `Rollback triggered for action ${actionId}.`,
                type: "info"
            })
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Shield Status Header */}
            <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-primary/5 p-8 shadow-2xl">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                    <Shield className="h-64 w-64 text-primary" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                <ShieldCheck className="h-6 w-6 text-primary" />
                            </div>
                            <h1 className="text-3xl font-heading font-bold tracking-tight">Helix Shield</h1>
                        </div>
                        <p className="text-muted-foreground text-sm max-w-lg">
                            Active Governance Layer for semi-autonomous agentic operations.
                            Monitoring HIPAA compliance, spend limits, and clinical integrity in real-time.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-2xl glass p-4 border border-white/10 shadow-sm">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">Enforcement</p>
                            <div className="flex items-end gap-2 px-1">
                                <span className="text-2xl font-bold text-emerald-500">Active</span>
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse mb-2" />
                            </div>
                        </div>
                        <div className="rounded-2xl glass p-4 border border-white/10 shadow-sm">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-1">Sensitivity</p>
                            <span className="text-2xl font-bold px-1 text-primary">High</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

                {/* Real-time Audit Trail */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <History className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-bold tracking-tight uppercase tracking-widest text-xs">Real-time Audit Trail</h2>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-muted text-[10px] font-mono text-muted-foreground">
                            LIVE FEED • {logs.length} EVENTS
                        </div>
                    </div>

                    <div className="space-y-4">
                        <AnimatePresence mode="popLayout">
                            {logs.map((log, i) => (
                                <motion.div
                                    key={log.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="group relative flex items-center gap-6 p-6 rounded-2xl border border-border bg-card hover:bg-accent/5 transition-all duration-300 shadow-sm"
                                >
                                    <div className="flex flex-col items-center">
                                        <div className={`h-12 w-12 rounded-full flex items-center justify-center border-2 ${log.status === 'VETOED' ? 'bg-destructive/10 border-destructive/20 text-destructive' :
                                            log.status === 'REVERTED' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' :
                                                'bg-primary/10 border-primary/20 text-primary'
                                            }`}>
                                            <Sparkles className="h-6 w-6" />
                                        </div>
                                        <div className="h-full w-px bg-border my-2" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded leading-none">
                                                {log.agent} Agent
                                            </span>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                {log.id}
                                            </span>
                                        </div>
                                        <h3 className="text-sm font-bold truncate leading-none mb-2">
                                            {log.action}: <span className="text-foreground/70 font-normal">{log.intent}</span>
                                        </h3>
                                        <p className="text-[11px] text-muted-foreground">
                                            Status: <span className={`font-bold uppercase tracking-tight ${log.status === 'VETOED' ? 'text-destructive' :
                                                log.status === 'REVERTED' ? 'text-yellow-600' :
                                                    'text-emerald-600'
                                                }`}>{log.status}</span>
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {log.status === 'Veto Period' && (
                                            <button
                                                onClick={() => handleVeto(log.id)}
                                                className="h-9 px-4 rounded-lg bg-destructive text-destructive-foreground text-[10px] font-bold uppercase tracking-widest hover:bg-destructive/90 transition-all flex items-center gap-2"
                                            >
                                                <Ban className="h-3 w-3" />
                                                Veto
                                            </button>
                                        )}
                                        {(log.status === 'Logged' || log.status === 'COMMITTED') && (
                                            <button
                                                onClick={() => handleRevert(log.id)}
                                                className="h-9 px-4 rounded-lg border border-border bg-background text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-all flex items-center gap-2"
                                            >
                                                <RotateCcw className="h-3 w-3" />
                                                Revert
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Policy Enforcement Side-panel */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5 text-yellow-500" />
                        <h2 className="text-lg font-bold tracking-tight uppercase tracking-widest text-xs font-heading">Policy Monitors</h2>
                    </div>

                    <div className="space-y-4">
                        {[
                            { name: "Commercial Spend Guard", status: "Nominal", alerts: 0, icon: Sparkles },
                            { name: "HIPAA PII Redaction", status: "Active", alerts: 0, icon: ShieldCheck },
                            { name: "Clinical Integrity Audit", status: "Warning", alerts: 2, icon: ShieldAlert },
                        ].map((policy, i) => (
                            <div key={i} className="p-4 rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="bg-muted p-2 rounded-xl">
                                        <policy.icon className={`h-4 w-4 ${policy.alerts > 0 ? 'text-yellow-500' : 'text-primary'}`} />
                                    </div>
                                    <div className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest ${policy.status === 'Warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-emerald-100 text-emerald-800'
                                        }`}>
                                        {policy.status}
                                    </div>
                                </div>
                                <h4 className="text-sm font-bold mb-1">{policy.name}</h4>
                                <p className="text-[11px] text-muted-foreground">
                                    {policy.alerts > 0 ? `${policy.alerts} anomalies detected in last 24h` : "No violations detected"}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="p-6 rounded-2xl border border-primary/20 bg-primary/5 flex flex-col items-center text-center">
                        <Activity className="h-8 w-8 text-primary mb-3" />
                        <h4 className="text-sm font-bold mb-1">Audit Log Health</h4>
                        <p className="text-[11px] text-muted-foreground mb-4">
                            Logs are immutable and synced to the Helix Genesis chain for verified compliance.
                        </p>
                        <button className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all">
                            Verify Logs
                        </button>
                    </div>
                </div>

            </div>
        </div>
    )
}
