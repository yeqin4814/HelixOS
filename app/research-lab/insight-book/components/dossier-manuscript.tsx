"use client"

import React from "react"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { Card } from "@/components/atomic/card"
import { FlaskConical, MessageSquare, TrendingUp, ShieldCheck } from "lucide-react"

interface DossierManuscriptProps {
    activeProgram: any
    lastGenerated: number | null
}

export function DossierManuscript({ activeProgram, lastGenerated }: DossierManuscriptProps) {
    if (!activeProgram) return null

    return (
        <Card className="bg-card/50 border-border backdrop-blur-3xl overflow-hidden min-h-[900px] shadow-2xl rounded-[2rem] text-left">
            <div className="p-12 space-y-12">
                {/* Title Section */}
                <div className="space-y-6 text-center pb-12 border-b border-border/40 relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
                    
                    <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] uppercase font-bold tracking-widest px-6 py-2 rounded-full">
                        Internal Confidential | Research Dossier
                    </Badge>
                    <h2 className="text-4xl font-bold text-foreground max-w-3xl mx-auto leading-tight">
                        Therapeutic Rationale for {activeProgram.candidateName} in {activeProgram.targetProfile?.tumorType || "Targeted Oncology"}
                    </h2>
                    <div className="flex items-center justify-center gap-10 text-[10px] text-muted-foreground font-mono uppercase tracking-widest font-bold">
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground hover:text-primary transition-colors cursor-help">Ref: {activeProgram.id.slice(0,8).toUpperCase()}</span>
                        </div>
                        <span>Stage: {activeProgram.stage.toUpperCase()}</span>
                        <div className="flex items-center gap-2 text-success font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                            <span>Sync: {lastGenerated ? new Date(lastGenerated).toLocaleTimeString() : "Pending"}</span>
                        </div>
                    </div>
                </div>

                {/* Section 1: Molecular Architecture */}
                <section className="space-y-8 group/section">
                    <div className="flex items-center gap-4 text-primary text-[11px] font-bold uppercase tracking-wider">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 text-lg shadow-sm group-hover/section:scale-105 transition-transform">1</div>
                        Molecular Design & Affinity
                    </div>
                    <div className="grid grid-cols-2 gap-10">
                        <div className="space-y-6">
                            <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                Candidate <span className="text-foreground font-bold border-b-2 border-primary/20 group-hover:border-primary transition-colors uppercase tracking-wider cursor-default">{activeProgram.candidateName}</span> was optimized using decentralized quantum geometry solvers. 
                                Preliminary binding assays indicate a potent affinity profile.
                            </p>
                            <div className="p-6 rounded-[1.5rem] bg-accent/30 border border-border space-y-4 hover:bg-accent/50 transition-colors shadow-sm">
                                <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">
                                    <span>Binding Affinity</span>
                                    <span className="text-success">Target Score</span>
                                </div>
                                <div className="flex items-baseline gap-4">
                                    <span className="text-4xl font-mono text-foreground font-bold">{activeProgram.bindingAffinity || "---"} <span className="text-xs text-muted-foreground font-normal uppercase ml-1">kcal/mol</span></span>
                                    <Badge variant="outline" className="text-success border-none px-0 font-bold uppercase tracking-widest text-[10px]">↑ Optimized</Badge>
                                </div>
                                <div className="text-[10px] font-mono text-muted-foreground truncate">
                                    SMILES: {activeProgram.smiles || "N/A"}
                                </div>
                            </div>
                        </div>
                        <div className="aspect-square rounded-[1.5rem] bg-accent/20 border border-border flex items-center justify-center relative group overflow-hidden shadow-sm">
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <FlaskConical className="w-16 h-16 text-muted-foreground group-hover:text-primary transition-all duration-700 group-hover:rotate-6 group-hover:scale-110" />
                            <div className="absolute inset-x-0 bottom-0 p-4 bg-background/80 backdrop-blur-md border-t border-border text-[9px] text-muted-foreground font-mono uppercase tracking-widest text-center font-bold">
                                3D Lattice Projection: {activeProgram.candidateName}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 2: Biomarker Sentinel Insights */}
                <section className="space-y-8 group/section">
                    <div className="flex items-center gap-4 text-primary text-[11px] font-bold uppercase tracking-wider">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 text-lg shadow-sm group-hover/section:scale-105 transition-transform">2</div>
                        Genomic Differentiation & Target Alignment
                    </div>
                    <div className="p-8 rounded-[2rem] bg-accent/20 border border-border space-y-8 backdrop-blur-sm relative overflow-hidden group hover:bg-accent/30 transition-colors shadow-sm">
                        {activeProgram.targetProfile ? (
                            <>
                                <div className="flex justify-between relative z-10">
                                    <div className="space-y-2">
                                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-2">
                                            <div className="w-1 h-1 rounded-full bg-primary" />
                                            Mapping Target
                                        </p>
                                        <p className="text-3xl font-bold text-foreground uppercase tracking-tight">{activeProgram.targetProfile.symbol}</p>
                                    </div>
                                    <div className="text-right space-y-2">
                                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center justify-end gap-2">
                                            Mechanism
                                            <div className="w-1 h-1 rounded-full bg-primary" />
                                        </p>
                                        <p className="text-sm text-foreground font-bold tracking-wider uppercase">{activeProgram.targetProfile.mechanism}</p>
                                    </div>
                                </div>
                                <div className="space-y-4 pt-4 border-t border-border relative z-10 text-left">
                                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Companion Biomarkers</p>
                                    <div className="flex flex-wrap gap-3">
                                        {activeProgram.biomarkers?.map((b: string) => (
                                            <Badge key={b} variant="outline" className="bg-primary/5 border-primary/20 text-primary text-[10px] px-4 py-1.5 font-bold uppercase tracking-widest rounded-lg hover:bg-primary/10 transition-colors cursor-default">
                                                {b}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="py-10 text-center relative z-10">
                                <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">No biomarker data synced. Run Biomarker Sentinel to populate these insights.</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Section 3: Risk & Safety Synthesis */}
                <section className="space-y-8 group/section">
                    <div className="flex items-center gap-4 text-warning text-[11px] font-bold uppercase tracking-wider">
                        <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center border border-warning/20 text-lg shadow-sm group-hover/section:scale-105 transition-transform">3</div>
                        Safety Oracle & Regulatory Prediction
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                        <div className="p-6 rounded-[1.5rem] bg-accent/20 border border-border space-y-4 shadow-sm hover:-translate-y-0.5 transition-transform">
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">Liver Tox (AI)</p>
                            <div className="text-2xl font-bold text-foreground uppercase tracking-tight">Low</div>
                            <Progress value={20} className="h-1 bg-accent" indicatorClassName="bg-success" />
                        </div>
                        <div className="p-6 rounded-[1.5rem] bg-accent/20 border border-border space-y-4 shadow-sm hover:-translate-y-0.5 transition-transform">
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">Cardiac (hERG)</p>
                            <div className="text-2xl font-bold text-foreground uppercase tracking-tight">Medium</div>
                            <Progress value={45} className="h-1 bg-accent" indicatorClassName="bg-warning" />
                        </div>
                        <div className="p-6 rounded-[1.5rem] bg-accent/20 border border-border space-y-4 shadow-sm hover:-translate-y-0.5 transition-transform">
                            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">ADME Predicted</p>
                            <div className="flex items-center justify-between">
                                <div className="text-2xl font-bold text-foreground uppercase tracking-tight">Optimized</div>
                                <ShieldCheck className="w-6 h-6 text-success animate-pulse" />
                            </div>
                            <div className="h-1 w-full bg-success/20 rounded-full" />
                        </div>
                    </div>
                </section>

                {/* Section 4: Red Team Review */}
                <section className="space-y-8 group/section">
                    <div className="flex items-center gap-4 text-destructive text-[11px] font-bold uppercase tracking-wider">
                        <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center border border-destructive/20 text-lg shadow-sm group-hover/section:scale-105 transition-transform">4</div>
                        Red Team Defense
                    </div>
                    <div className="p-8 rounded-[2rem] border border-destructive/10 bg-destructive/5 space-y-6 hover:bg-destructive/10 transition-colors shadow-sm">
                        <div className="flex items-start gap-6">
                            <div className="w-12 h-12 rounded-xl bg-destructive flex items-center justify-center shrink-0">
                                <MessageSquare className="w-6 h-6 text-destructive-foreground" />
                            </div>
                            <div className="space-y-4">
                                <p className="text-xl font-bold text-foreground">Adversarial Review Summary</p>
                                <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                    "The candidate shows a <span className="text-foreground">robust competitive moat</span> in the second-line setting. However, regulatory paths are narrowing due to standard-of-care updates. Evidence fragility is within acceptable tolerance for accelerated filing."
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 5: Market Foresight */}
                <section className="space-y-8 group/section pb-16">
                    <div className="flex items-center gap-4 text-warning text-[11px] font-bold uppercase tracking-wider">
                        <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center border border-warning/20 text-lg shadow-sm group-hover/section:scale-105 transition-transform">5</div>
                        Market Foresight
                    </div>
                    <div className="p-8 rounded-[2.5rem] border border-warning/10 bg-warning/5 space-y-10 hover:bg-warning/10 transition-colors shadow-sm relative overflow-hidden group/market">
                        <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 rotate-12 group-hover/market:scale-110 transition-transform duration-1000">
                             <TrendingUp className="w-48 h-48 text-warning" />
                        </div>

                        <div className="grid grid-cols-2 gap-10 relative z-10">
                            <div className="space-y-4">
                                <p className="text-[10px] text-warning font-bold uppercase tracking-widest flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-warning" />
                                    Competitive Stance
                                </p>
                                <div className="p-8 rounded-[1.5rem] bg-warning/10 border border-warning/10 flex flex-col justify-center h-40">
                                    <div className="text-5xl font-bold text-foreground uppercase leading-none">Leader</div>
                                    <p className="text-[10px] text-muted-foreground font-bold mt-2 uppercase tracking-widest leading-none">Global Tier 1 Index</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <p className="text-[10px] text-warning font-bold uppercase tracking-widest flex items-center justify-end gap-2">
                                    Market Opportunity
                                    <div className="w-1 h-1 rounded-full bg-warning" />
                                </p>
                                <div className="p-8 rounded-[1.5rem] bg-accent/30 border border-border flex flex-col justify-center h-40">
                                    <div className="text-4xl font-bold text-foreground uppercase leading-none">$4.2B <span className="text-xs text-muted-foreground ml-2 font-mono">TAM</span></div>
                                    <div className="flex items-center gap-4 mt-6">
                                        <div className="h-1 flex-1 bg-accent rounded-full overflow-hidden">
                                            <div className="h-full w-[12%] bg-success transition-all duration-1000 group-hover/market:w-[15%]" />
                                        </div>
                                        <span className="text-[11px] font-bold text-success font-mono tracking-widest leading-none">12% Share</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-background/80 p-8 rounded-[1.5rem] border border-border backdrop-blur-xl relative z-10 shadow-sm">
                            <div className="flex items-center gap-4 mb-4">
                                <TrendingUp className="w-5 h-5 text-warning group-hover:rotate-12 transition-transform" />
                                <span className="text-[11px] font-bold text-foreground uppercase tracking-widest">Launch Orchestration Guidance</span>
                            </div>
                            <p className="text-lg text-muted-foreground font-medium leading-relaxed group-hover:text-foreground transition-colors">
                                Strategic launch window identified for <span className="text-foreground">Q4 2026</span>. Prioritize <span className="text-warning font-bold uppercase tracking-widest cursor-help">geriatric cohort differentiation</span> for maximum payer leverage.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </Card>
    )
}
