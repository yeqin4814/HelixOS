"use client"

import { AIModel } from "../model-card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Cpu, Users, Database, FileText, Target, Layers, Network, ExternalLink, ShieldCheck, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

interface ModelDetailViewProps {
    model: AIModel
}

export function ModelDetailView({ model }: ModelDetailViewProps) {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Strategy / FAIR Header */}
            <div className="flex items-start justify-between bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="flex gap-5">
                    <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner border border-primary/5">
                        <Cpu className="h-7 w-7" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-3xl font-heading font-black tracking-tight text-foreground">{model.name}</h2>
                            <Badge variant="outline" className="h-5 px-1.5 font-bold uppercase tracking-widest text-[8px] bg-muted/50">v{model.version}</Badge>
                        </div>
                        <p className="text-muted-foreground mt-1 text-sm leading-relaxed max-w-2xl">{model.purpose}</p>
                        <div className="flex items-center gap-4 mt-4">
                            <div className="flex items-center gap-1.5 bg-background border px-2 py-1 rounded-lg">
                                <span className={cn(
                                    "h-1.5 w-1.5 rounded-full",
                                    model.status === "Production" ? "bg-emerald-500" : "bg-blue-500"
                                )}></span>
                                <span className="text-[10px] font-bold uppercase tracking-wider">{model.status}</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-background border px-2 py-1 rounded-lg">
                                <Activity className={cn("h-3 w-3", model.driftScore > 5 ? "text-destructive" : "text-indigo-500")} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Drift: {model.driftScore}%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-3 shrink-0">
                    <Badge variant="outline" className={cn(
                        "gap-1.5 px-3 py-1.5 rounded-xl font-bold border",
                        model.complianceStatus === "Compliant"
                            ? "border-emerald-500 text-emerald-600 bg-emerald-50"
                            : "border-amber-500 text-amber-600 bg-amber-50"
                    )}>
                        <ShieldCheck className="h-4 w-4" />
                        {model.complianceStatus}
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Column 1: Core FAIR Info */}
                <div className="md:col-span-2 space-y-6">
                    {/* Methodology & Objective */}
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-primary" /> ML Methodology
                                </h3>
                                <div className="p-4 rounded-xl bg-muted/20 border border-border/50">
                                    <span className="font-bold text-lg text-foreground tracking-tight">{model.methodology || "Proprietary Architecture"}</span>
                                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed italic">The core algorithmic approach used to achieve the declared objective.</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <Target className="h-4 w-4 text-indigo-500" /> Strategic Objective
                                </h3>
                                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                                    <span className="font-bold text-lg text-indigo-600 tracking-tight">{model.objective || "Generic Prediction"}</span>
                                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed italic">The primary business or clinical outcome this model aims to fulfill.</p>
                                </div>
                            </div>
                        </div>

                        {/* Applications */}
                        <div className="space-y-4 pt-4 border-t border-dashed">
                            <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <Network className="h-4 w-4 text-emerald-500" /> Embedded Applications
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {model.applications?.map((app, i) => (
                                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-background border shadow-sm group hover:border-primary/50 transition-colors">
                                        <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                                        <span className="text-[11px] font-bold text-foreground">{app}</span>
                                    </div>
                                )) || <span className="text-xs text-muted-foreground">No applications currently documented.</span>}
                            </div>
                        </div>
                    </div>

                    {/* Training & Reference Data */}
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
                        <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Database className="h-4 w-4 text-amber-500" /> Referenced Data Assets
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                            {model.datasets?.map((ds, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-amber-500/[0.03] border border-amber-500/10 hover:bg-amber-500/[0.05] transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 border border-amber-200 shadow-sm">
                                            <Database className="h-4 w-4" />
                                        </div>
                                        <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{ds}</span>
                                    </div>
                                    <Badge variant="outline" className="text-[9px] uppercase tracking-widest font-black text-muted-foreground/60 border-amber-500/20">Marketplace Asset</Badge>
                                </div>
                            )) || <p className="text-sm text-muted-foreground">No explicit dataset linked to this model's FAIR registry yet.</p>}
                        </div>
                    </div>
                </div>

                {/* Right Column: Stakeholders & Metadata */}
                <div className="space-y-6">
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
                        <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Users className="h-4 w-4 text-primary" /> Model Ownership
                        </h3>
                        <Separator />
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">Internal Stewardship Team</span>
                                <div className="space-y-2">
                                    {model.team?.internal.map((member, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-xs font-black uppercase shadow-sm">
                                                {member.substring(0, 2)}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-foreground">{member}</span>
                                                <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-tighter">Helix Authorized Team</span>
                                            </div>
                                        </div>
                                    )) || <span className="text-xs italic text-muted-foreground">Internal team attribution missing.</span>}
                                </div>
                            </div>

                            {model.team?.external && model.team.external.length > 0 && (
                                <div className="space-y-3 pt-6 border-t border-dashed">
                                    <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">External Collaborators</span>
                                    <div className="space-y-2">
                                        {model.team.external.map((partner, i) => (
                                            <div key={i} className="flex items-center gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-500/10 text-slate-500 border border-slate-500/20 text-xs font-black uppercase shadow-sm">
                                                    {partner.substring(0, 2)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-foreground">{partner}</span>
                                                    <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-tighter">Academic/Industry Partner</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-muted/30 border border-border rounded-2xl p-6 space-y-4">
                        <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <FileText className="h-4 w-4" /> Training Metadata
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Original Training Data</span>
                                <p className="text-xs font-medium text-foreground mt-1">{model.trainingData}</p>
                            </div>
                            {model.standards && model.standards.length > 0 && (
                                <div>
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Technical Standards</span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {model.standards.map((s, i) => (
                                            <Badge key={i} variant="secondary" className="text-[9px] px-2 py-0.5 rounded-lg border-primary/20">{s}</Badge>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
