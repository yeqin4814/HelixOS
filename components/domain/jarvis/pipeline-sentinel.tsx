"use client"

import React from "react"
import { motion } from "framer-motion"
import { Microscope, FileText, Timer, ShieldAlert } from "lucide-react"

export function PipelineWatch() {
    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 flex items-center gap-2 mb-2">
                <Microscope className="h-3 w-3" />
                R&D Pipeline Watch
            </h2>

            <div className="relative aspect-square w-full rounded-2xl bg-slate-900/40 border border-slate-800/50 overflow-hidden flex items-center justify-center group">
                {/* Hex Mesh Background */}
                <div
                    className="absolute inset-0 opacity-5 pointer-events-none"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M15 0L30 8.66V25.98L15 34.64L0 25.98V8.66L15 0Z' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E")`,
                        backgroundSize: '30px 45px'
                    }}
                />

                {/* Molecule Representation (Simplified CSS Animation) */}
                <div className="relative h-32 w-32">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 border border-teal-500/20 rounded-full"
                    />
                    <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-4 border border-teal-500/40 rounded-full border-dashed"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-8 w-8 bg-teal-500 rounded-full blur-md opacity-20 animate-pulse" />
                        <div className="h-4 w-4 bg-teal-400 rounded-full shadow-[0_0_15px_rgba(45,212,191,0.5)]" />
                    </div>
                </div>

                {/* HUD Overlay */}
                <div className="absolute top-4 left-4">
                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Lead Compound</div>
                    <div className="text-sm font-black text-white">XJ-9 Biomarker</div>
                </div>

                <div className="absolute bottom-4 right-4 text-right">
                    <div className="text-[9px] font-black text-teal-400 uppercase tracking-widest leading-none mb-1">Phase 2 status</div>
                    <div className="text-sm font-black text-slate-300">Analysis Complete</div>
                </div>
            </div>

            <div className="p-4 rounded-xl bg-teal-500/5 border border-teal-500/20 flex items-center gap-4">
                <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-teal-500/10 flex items-center justify-center border border-teal-500/20">
                    <FileText className="h-5 w-5 text-teal-500" />
                </div>
                <div>
                    <h4 className="text-[11px] font-bold text-white">Binding Affinity Score</h4>
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black mt-0.5">0.84 Ki nM (Verified)</p>
                </div>
            </div>
        </div>
    )
}

export function ComplianceSentinel() {
    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 flex items-center gap-2 mb-2">
                <ShieldAlert className="h-3 w-3" />
                Compliance Sentinel
            </h2>

            <div className="grid gap-3">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/50 flex flex-col gap-2 relative overflow-hidden group">
                    <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 leading-none">Rhapsido® US Launch</span>
                        <Timer className="h-3 w-3 text-slate-600" />
                    </div>
                    <div className="text-xl font-black text-white tabular-nums">14:02:51:12</div>
                    <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full w-3/4 bg-primary" />
                        </div>
                        <span className="text-[8px] font-bold text-slate-500 uppercase">T-14d</span>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                        <span className="text-[10px] font-bold text-slate-200 uppercase tracking-widest">GDPR Audit</span>
                    </div>
                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Compliant</span>
                </div>
            </div>
        </div>
    )
}
