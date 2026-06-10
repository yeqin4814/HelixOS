"use client"

import React, { useState, useEffect } from "react"
import { Shield, ShieldAlert, ShieldCheck, History, RotateCcw, Ban, Sparkles, Activity } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { PageHeader } from "@/components/atomic/page-header"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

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
    const { feedback, setLoading, setSuccess, setError } = useFeedback()

    const fetchAuditTrail = async () => {
        const response = await fetch("/api/governance/audit", { cache: "no-store" })
        const payload = await response.json().catch(() => null)
        if (!response.ok || !payload?.success) {
            throw new Error(payload?.message || "Failed to load audit trail")
        }
        return payload
    }

    const postGovernanceAction = async (path: string, body: Record<string, string>) => {
        const response = await fetch(path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        })
        const payload = await response.json().catch(() => null)
        if (!response.ok || !payload?.success) {
            throw new Error(payload?.message || "Governance action failed")
        }
        return payload
    }

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading("Loading audit trail")
            try {
                const res = await fetchAuditTrail()
                if (res.success && res.recentActivity) {
                    setLogs(res.recentActivity)
                    setSuccess("Audit trail loaded")
                } else if (!res.success) {
                    setError(res.message || "Failed to load audit trail")
                }
            } catch (error) {
                console.error("Failed to load audit trail:", error)
                setError(error instanceof Error ? error.message : "Failed to load audit trail")
            }
        }
        fetchLogs()
    }, [setError, setLoading, setSuccess])

    const handleVeto = async (actionId: string) => {
        try {
            const res = await postGovernanceAction("/api/governance/veto", {
                actionId,
                reason: "User veto from Safety Dashboard",
            })
            if (res.success) {
                setLogs(prev => prev.map(log =>
                    log.id === actionId ? { ...log, status: "VETOED" } : log
                ))
                setSuccess(`Agentic action ${actionId} has been blocked.`)
            } else {
                setError(res.message || `Failed to veto action ${actionId}`)
            }
        } catch (error) {
            console.error(`Failed to veto action ${actionId}:`, error)
            setError(error instanceof Error ? error.message : `Failed to veto action ${actionId}`)
        }
    }

    const handleRevert = async (actionId: string) => {
        try {
            const res = await postGovernanceAction("/api/governance/revert", { actionId })
            if (res.success) {
                setLogs(prev => prev.map(log =>
                    log.id === actionId ? { ...log, status: "REVERTED" } : log
                ))
                setSuccess(`Rollback triggered for action ${actionId}.`)
            } else {
                setError(res.message || `Failed to revert action ${actionId}`)
            }
        } catch (error) {
            console.error(`Failed to revert action ${actionId}:`, error)
            setError(error instanceof Error ? error.message : `Failed to revert action ${actionId}`)
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <InlineStatus feedback={feedback} />
            <PageHeader
                title="Helix"
                secondaryTitle="Shield"
                description="Active Governance Layer for semi-autonomous operations / Real-time HIPAA compliance and clinical integrity surveillance."
                badge="Security Genesis"
                badgeVariant="indigo"
                icon={ShieldCheck}
            >
                <div className="flex flex-wrap items-center gap-4">
                    <div className="rounded-lg glass-premium p-3 border-white/50 dark:border-white/10 shadow-sm min-w-[140px] transition-all hover:scale-105 cursor-default">
                        <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.2em] px-1 mb-1">Enforcement</p>
                        <div className="flex items-center gap-2 px-1">
                            <span className="text-sm font-black text-success uppercase tracking-widest">Active</span>
                            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                        </div>
                    </div>
                    <div className="rounded-lg glass-premium p-3 border-white/50 dark:border-white/10 shadow-sm min-w-[140px] transition-all hover:scale-105 cursor-default">
                        <p className="text-[10px] font-black text-primary/40 uppercase tracking-[0.2em] px-1 mb-1">Sensitivity</p>
                        <span className="text-sm font-black px-1 text-primary uppercase tracking-widest">Ultra</span>
                    </div>
                </div>
            </PageHeader>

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
                                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
                                    className="group relative flex items-center gap-6 p-6 rounded-lg glass-premium border-white/40 dark:border-white/10 hover:shadow-premium hover:-translate-y-1 transition-all duration-500 cursor-pointer overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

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

                                    <div className="flex items-center gap-2 relative z-10 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-500">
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
                            <div key={i} className="p-6 rounded-lg glass-premium border-white/40 dark:border-white/10 shadow-sm hover:shadow-premium hover:-translate-y-1 transition-all duration-500 group/policy cursor-pointer">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="bg-muted p-2 rounded-lg">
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

                    <div className="p-6 rounded-lg border border-primary/20 bg-primary/5 flex flex-col items-center text-center">
                        <Activity className="h-8 w-8 text-primary mb-3" />
                        <h4 className="text-sm font-bold mb-1">Audit Log Health</h4>
                        <p className="text-[11px] text-muted-foreground mb-4">
                            Logs are immutable and synced to the Helix Genesis chain for verified compliance.
                        </p>
                        <button className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all">
                            Verify Logs
                        </button>
                    </div>
                </div>

            </div>
        </div>
    )
}
