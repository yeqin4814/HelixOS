"use client"

import React from "react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Card } from "@/components/ui/card"
import { FlaskConical, MessageSquare, TrendingUp, ShieldCheck } from "lucide-react"

interface DossierManuscriptProps {
    activeProgram: any
    lastGenerated: number | null
}

export function DossierManuscript({ activeProgram, lastGenerated }: DossierManuscriptProps) {
    if (!activeProgram) return null

    return (
        <Card className="bg-gradient-to-b from-zinc-900/50 to-black border-zinc-800 backdrop-blur-3xl overflow-hidden min-h-[900px] shadow-2xl rounded-[3rem] text-left">
            <div className="p-16 space-y-16">
                {/* Title Section */}
                <div className="space-y-6 text-center pb-12 border-b border-white/5 relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
                    
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/50 text-[10px] uppercase font-black tracking-[0.3em] px-6 py-2 rounded-full">
                        Internal Confidential | Research Dossier
                    </Badge>
                    <h2 className="text-4xl font-serif text-white italic max-w-3xl mx-auto leading-tight">
                        Therapeutic Rationale for {activeProgram.candidateName} in {activeProgram.targetProfile?.tumorType || "Targeted Oncology"}
                    </h2>
                    <div className="flex items-center justify-center gap-10 text-[10px] text-zinc-600 font-mono uppercase tracking-widest font-black italic">
                        <div className="flex items-center gap-2">
                            <span className="text-zinc-800 hover:text-emerald-500 transition-colors cursor-help group/id">Ref: {activeProgram.id.slice(0,8).toUpperCase()}</span>
                        </div>
                        <span>Stage: {activeProgram.stage.toUpperCase()}</span>
                        <div className="flex items-center gap-2 text-emerald-900 font-black">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Sync: {lastGenerated ? new Date(lastGenerated).toLocaleTimeString() : "Pending"}</span>
                        </div>
                    </div>
                </div>

                {/* Section 1: Molecular Architecture */}
                <section className="space-y-10 group/section">
                    <div className="flex items-center gap-4 text-emerald-400 text-[11px] font-black uppercase tracking-[0.4em] italic">
                        <div className="w-8 h-8 rounded-xl bg-emerald-950/50 flex items-center justify-center border border-emerald-500/30 font-serif italic text-lg shadow-inner group-hover/section:scale-110 transition-transform">1</div>
                        Molecular Design & Affinity
                    </div>
                    <div className="grid grid-cols-2 gap-12">
                        <div className="space-y-6">
                            <p className="text-lg text-zinc-400 leading-relaxed font-serif italic">
                                Candidate <span className="text-zinc-100 font-black border-b-2 border-emerald-600/30 group-hover:border-emerald-500 transition-colors uppercase tracking-widest cursor-default">{activeProgram.candidateName}</span> was optimized using decentralized quantum geometry solvers. 
                                Preliminary binding assays indicate a potent affinity profile.
                            </p>
                            <div className="p-8 rounded-[2.5rem] bg-black/40 border border-white/5 space-y-4 hover:bg-black/60 transition-colors shadow-inner">
                                <div className="flex justify-between text-[10px] text-zinc-600 uppercase font-black italic tracking-widest leading-none">
                                    <span>Binding Affinity</span>
                                    <span className="text-emerald-500">Target Score</span>
                                </div>
                                <div className="flex items-baseline gap-4">
                                    <span className="text-4xl font-mono text-white italic font-black shadow-[0_0_20px_rgba(255,255,255,0.05)]">{activeProgram.bindingAffinity || "---"} <span className="text-xs text-zinc-600 not-italic uppercase ml-1">kcal/mol</span></span>
                                    <Badge variant="outline" className="text-emerald-500 border-none px-0 font-black italic uppercase tracking-widest text-[10px]">↑ Optimized</Badge>
                                </div>
                                <div className="text-[10px] font-mono text-zinc-800 line-clamp-1 italic truncate">
                                    SMILES: {activeProgram.smiles || "N/A"}
                                </div>
                            </div>
                        </div>
                        <div className="aspect-square rounded-[2rem] bg-black border border-white/5 flex items-center justify-center relative group overflow-hidden shadow-2xl">
                            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <FlaskConical className="w-16 h-16 text-zinc-900 group-hover:text-emerald-800 transition-all duration-700 group-hover:rotate-12 group-hover:scale-110" />
                            <div className="absolute inset-x-0 bottom-0 p-6 bg-zinc-950/90 backdrop-blur-xl border-t border-white/5 text-[9px] text-zinc-600 font-mono uppercase tracking-[0.2em] text-center font-black italic">
                                3D Lattice Projection: {activeProgram.candidateName}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 2: Biomarker Sentinel Insights */}
                <section className="space-y-10 group/section">
                    <div className="flex items-center gap-4 text-cyan-400 text-[11px] font-black uppercase tracking-[0.4em] italic">
                        <div className="w-8 h-8 rounded-xl bg-cyan-950/50 flex items-center justify-center border border-cyan-500/30 font-serif italic text-lg shadow-inner group-hover/section:scale-110 transition-transform">2</div>
                        Genomic Differentiation & Target Alignment
                    </div>
                    <div className="p-10 rounded-[3rem] bg-cyan-950/5 border border-cyan-500/20 space-y-8 backdrop-blur-sm relative overflow-hidden group hover:bg-cyan-950/10 transition-colors shadow-2xl shadow-cyan-950/10">
                        {activeProgram.targetProfile ? (
                            <>
                                <div className="flex justify-between relative z-10">
                                    <div className="space-y-2">
                                        <p className="text-[10px] text-cyan-600 font-black uppercase tracking-widest italic outline-none flex items-center gap-2">
                                            <div className="w-1 h-1 rounded-full bg-cyan-500" />
                                            Mapping Target
                                        </p>
                                        <p className="text-3xl font-black text-white uppercase italic tracking-tighter group-active:scale-95 transition-transform">{activeProgram.targetProfile.symbol}</p>
                                    </div>
                                    <div className="text-right space-y-2">
                                        <p className="text-[10px] text-cyan-600 font-black uppercase tracking-widest italic flex items-center justify-end gap-2">
                                            Mechanism
                                            <div className="w-1 h-1 rounded-full bg-cyan-500" />
                                        </p>
                                        <p className="text-sm text-zinc-400 font-black italic tracking-widest uppercase">{activeProgram.targetProfile.mechanism}</p>
                                    </div>
                                </div>
                                <div className="space-y-4 pt-4 border-t border-cyan-500/10 relative z-10 text-left">
                                    <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] italic">Companion Biomarkers</p>
                                    <div className="flex flex-wrap gap-3">
                                        {activeProgram.biomarkers?.map((b: string) => (
                                            <Badge key={b} variant="outline" className="bg-cyan-500/5 border-cyan-500/20 text-cyan-500 text-[10px] px-6 py-2 font-black italic uppercase tracking-widest rounded-xl hover:bg-cyan-500/10 transition-colors cursor-default">
                                                {b}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="py-10 text-center relative z-10 italic">
                                <p className="text-sm text-zinc-700 font-serif uppercase tracking-[0.2em]">No biomarker data synced. Run Biomarker Sentinel to populate these insights.</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Section 3: Risk & Safety Synthesis */}
                <section className="space-y-10 group/section">
                    <div className="flex items-center gap-4 text-amber-500 text-[11px] font-black uppercase tracking-[0.4em] italic">
                        <div className="w-8 h-8 rounded-xl bg-amber-950/50 flex items-center justify-center border border-amber-500/30 font-serif italic text-lg shadow-inner group-hover/section:scale-110 transition-transform">3</div>
                        Safety Oracle & Regulatory Prediction
                    </div>
                    <div className="grid grid-cols-3 gap-8">
                        <div className="p-8 rounded-[2.5rem] bg-zinc-950 border border-white/5 space-y-4 shadow-xl hover:-translate-y-1 transition-transform group/card">
                            <p className="text-[9px] text-zinc-700 uppercase font-black italic tracking-widest">Liver Tox (AI)</p>
                            <div className="text-2xl font-black text-white italic italic uppercase tracking-tighter">Low</div>
                            <Progress value={20} className="h-1 bg-zinc-900 overflow-hidden" indicatorClassName="bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </div>
                        <div className="p-8 rounded-[2.5rem] bg-zinc-950 border border-white/5 space-y-4 shadow-xl hover:-translate-y-1 transition-transform group/card">
                            <p className="text-[9px] text-zinc-700 uppercase font-black italic tracking-widest">Cardiac (hERG)</p>
                            <div className="text-2xl font-black text-white italic uppercase tracking-tighter italic">Medium</div>
                            <Progress value={45} className="h-1 bg-zinc-900 overflow-hidden" indicatorClassName="bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                        </div>
                        <div className="p-8 rounded-[2.5rem] bg-zinc-950 border border-white/5 space-y-4 shadow-xl hover:-translate-y-1 transition-transform group/card">
                            <p className="text-[9px] text-zinc-700 uppercase font-black italic tracking-widest">ADME Predicted</p>
                            <div className="flex items-center justify-between">
                                <div className="text-2xl font-black text-white italic uppercase tracking-tighter italic">Optimized</div>
                                <ShieldCheck className="w-6 h-6 text-emerald-500 animate-pulse" />
                            </div>
                            <div className="h-1 w-full bg-emerald-500/10 rounded-full group-hover:bg-emerald-500/20 transition-colors" />
                        </div>
                    </div>
                </section>

                {/* Section 4: Red Team Review */}
                <section className="space-y-10 group/section">
                    <div className="flex items-center gap-4 text-rose-500 text-[11px] font-black uppercase tracking-[0.4em] italic">
                        <div className="w-8 h-8 rounded-xl bg-rose-950/50 flex items-center justify-center border border-rose-500/30 font-serif italic text-lg shadow-inner group-hover/section:scale-110 transition-transform">4</div>
                        Red Team Defense
                    </div>
                    <div className="p-10 rounded-[3rem] border border-rose-500/10 bg-rose-500/5 space-y-6 hover:bg-rose-500/10 transition-colors shadow-2xl shadow-rose-950/20">
                        <div className="flex items-start gap-8">
                            <div className="w-14 h-14 rounded-2xl bg-rose-500 flex items-center justify-center shrink-0 shadow-[0_0_30px_rgba(244,63,94,0.3)]">
                                <MessageSquare className="w-7 h-7 text-white" />
                            </div>
                            <div className="space-y-4">
                                <p className="text-xl font-black text-white italic uppercase tracking-tighter">Adversarial Review Summary</p>
                                <p className="text-lg text-zinc-500 leading-relaxed font-serif italic">
                                    "The candidate shows a <span className="text-white">robust competitive moat</span> in the second-line setting. However, regulatory paths are narrowing due to standard-of-care updates. Evidence fragility is within acceptable tolerance for accelerated filing."
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 5: Market Foresight */}
                <section className="space-y-10 group/section pb-16">
                    <div className="flex items-center gap-4 text-orange-500 text-[11px] font-black uppercase tracking-[0.4em] italic">
                        <div className="w-8 h-8 rounded-xl bg-orange-950/50 flex items-center justify-center border border-orange-500/30 font-serif italic text-lg shadow-inner group-hover/section:scale-110 transition-transform">5</div>
                        Market Foresight
                    </div>
                    <div className="p-10 rounded-[3rem] border border-orange-500/10 bg-orange-500/5 space-y-10 hover:bg-orange-500/10 transition-colors shadow-2xl relative overflow-hidden group/market text-left">
                        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover/market:scale-110 transition-transform duration-1000">
                             <TrendingUp className="w-64 h-64 text-orange-400" />
                        </div>

                        <div className="grid grid-cols-2 gap-12 relative z-10">
                            <div className="space-y-4">
                                <p className="text-[10px] text-orange-600 font-black uppercase tracking-widest italic outline-none flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                                    Competitive Stance
                                </p>
                                <div className="p-10 rounded-[2.5rem] bg-orange-950/20 border border-orange-500/10 flex flex-col justify-center h-44 shadow-inner">
                                    <div className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none italic">Leader</div>
                                    <p className="text-[10px] text-orange-800 font-black mt-2 uppercase tracking-widest leading-none">Global Tier 1 Index</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <p className="text-[10px] text-orange-600 font-black uppercase tracking-widest italic outline-none flex items-center justify-end gap-2">
                                    Market Opportunity
                                    <div className="w-1 h-1 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                                </p>
                                <div className="p-10 rounded-[2.5rem] bg-zinc-950/80 border border-white/5 flex flex-col justify-center h-44 shadow-inner">
                                    <div className="text-4xl font-black text-white italic tracking-tighter uppercase italic leading-none">$4.2B <span className="text-xs not-italic text-zinc-700 ml-2 font-mono">TAM</span></div>
                                    <div className="flex items-center gap-4 mt-6">
                                        <div className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden shadow-inner">
                                            <div className="h-full w-[12%] bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000 group-hover/market:w-[15%]" />
                                        </div>
                                        <span className="text-[11px] font-black text-emerald-500 font-mono italic tracking-widest leading-none">12% Share</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 backdrop-blur-xl relative z-10 shadow-2xl">
                            <div className="flex items-center gap-4 mb-4">
                                <TrendingUp className="w-5 h-5 text-orange-500 group-hover:rotate-12 transition-transform" />
                                <span className="text-[11px] font-black text-white uppercase tracking-[0.3em] font-black italic">Launch Orchestration Guidance</span>
                            </div>
                            <p className="text-lg text-zinc-500 font-serif italic leading-relaxed group-hover:text-zinc-400 transition-colors">
                                Strategic launch window identified for <span className="text-white">Q4 2026</span>. Prioritize <span className="text-orange-500 font-black uppercase tracking-widest italic cursor-help">geriatric cohort differentiation</span> for maximum payer leverage.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </Card>
    )
}
