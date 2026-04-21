"use client"

import React from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/atomic/dialog"
import { Badge } from "@/components/atomic/badge"
import { ShieldAlert, Database, ArrowRight, Activity, HardDrive } from "lucide-react"
import { Separator } from "@/components/atomic/separator"
import { cn } from "@/lib/utils"

interface RiskDrillDownProps {
    isOpen: boolean
    onClose: () => void
    region: string
    domain: string
    risk: string
}

// Mock detailed risk data
const MOCK_BREACH_DETAILS = [
    {
        id: "BR-001",
        asset: "Patient_Registry_Gold",
        policy: "PII Masking Enforcement",
        severity: "High",
        status: "Active",
        impact: "Clinical Research"
    },
    {
        id: "BR-002",
        asset: "EMR_Ingest_v4",
        policy: "Retention Compliance",
        severity: "Medium",
        status: "Investigation",
        impact: "Data Engineering"
    },
    {
        id: "BR-003",
        asset: "Claims_OMOP_Normalized",
        policy: "Cross-Border Transfer",
        severity: "High",
        status: "Auto-Remediating",
        impact: "Legal / Compliance"
    }
]

export function RiskDrillDown({ isOpen, onClose, region, domain, risk }: RiskDrillDownProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl bg-card border-border/50 text-foreground tabular-nums p-0 overflow-hidden rounded-[2rem]">
                <div className="flex flex-col h-full">
                    {/* Header Section */}
                    <div className="bg-muted/30 p-8 border-b border-border/50">
                        <div className="flex items-center gap-3 mb-4">
                            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 h-6">
                                {region}
                            </Badge>
                            <ArrowRight className="h-4 w-4 text-muted-foreground/40" />
                            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 h-6">
                                {domain}
                            </Badge>
                        </div>

                        <div className="flex items-end justify-between">
                            <div>
                                <DialogTitle className="text-3xl font-heading font-black tracking-tight mb-2">
                                    Topology Drill-down
                                </DialogTitle>
                                <DialogDescription className="text-muted-foreground max-w-md">
                                    Tracing active risk signals from the {domain} domain in {region} directly to source infrastructure.
                                </DialogDescription>
                            </div>

                            <div className={cn(
                                "p-4 rounded-2xl border text-right min-w-[140px]",
                                risk === "High" ? "bg-destructive/5 border-destructive/20" : "bg-warning/5 border-warning/20"
                            )}>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Risk Level</div>
                                <div className={cn(
                                    "text-2xl font-black italic",
                                    risk === "High" ? "text-destructive" : "text-amber-600"
                                )}>
                                    {risk}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Sidebar: Stats */}
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Affected Nodes</h4>
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 border border-border">
                                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                                        <Database className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold">14</div>
                                        <div className="text-[10px] text-muted-foreground uppercase font-black">Data Assets</div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Compliance Pulse</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-muted-foreground">Policy Coverage</span>
                                        <span className="font-bold">82%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                        <div className="h-full w-[82%] bg-primary" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Content: Breach Timeline/List */}
                        <div className="lg:col-span-2 space-y-4">
                            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                                <ShieldAlert className="h-3 w-3 text-destructive" />
                                Active Breaches (3)
                            </h4>

                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                                {MOCK_BREACH_DETAILS.map((breach) => (
                                    <div key={breach.id} className="group p-4 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-muted text-foreground">
                                                    <HardDrive className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold group-hover:text-primary transition-colors">{breach.asset}</div>
                                                    <div className="text-[10px] text-muted-foreground uppercase">{breach.id}</div>
                                                </div>
                                            </div>
                                            <Badge variant={breach.severity === "High" ? "destructive" : "secondary"} className="text-[9px] font-black italic">
                                                {breach.severity}
                                            </Badge>
                                        </div>

                                        <Separator className="mb-3 opacity-50" />

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <ShieldAlert className="h-3 w-3" />
                                                Violates: <span className="text-foreground font-medium">{breach.policy}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
                                                <Activity className="h-2.5 w-2.5" />
                                                {breach.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Footer Action */}
                    <div className="bg-muted/30 p-6 border-t border-border/50 flex justify-between items-center">
                        <div className="text-[10px] text-muted-foreground italic flex items-center gap-2">
                            <Activity className="h-3 w-3 text-primary animate-pulse" />
                            Real-time lineage ingestion active
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={onClose}
                                className="px-6 py-2 rounded-xl text-xs font-bold hover:bg-muted transition-colors"
                            >
                                Close View
                            </button>
                            <button className="px-6 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-black shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
                                Remediate Domain
                            </button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
