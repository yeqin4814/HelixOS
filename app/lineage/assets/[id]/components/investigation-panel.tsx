"use client"

import * as React from "react"
import { AlertTriangle, ShieldAlert, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/atomic/button"

interface InvestigationPanelProps {
    incidentId: string;
    onClose: () => void;
}

export function InvestigationPanel({ incidentId, onClose }: InvestigationPanelProps) {
    return (
        <div className="bg-slate-900 rounded-2xl border border-indigo-500/30 shadow-2xl p-8 animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <ShieldAlert className="h-32 w-32 text-indigo-400" />
            </div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/50">
                            <AlertTriangle className="h-5 w-5 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Incident Investigation: {incidentId}</h3>
                            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Type: Schema Drift • Severity: High</p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-slate-400 hover:text-white hover:bg-white/10 rounded-xl text-xs font-bold"
                    >
                        Close Panel [Esc]
                    </Button>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                            <div className="text-[9px] font-black text-slate-500 uppercase mb-3">Expected Schema (v2.1)</div>
                            <div className="space-y-2 font-mono text-[10px]">
                                <div className="flex justify-between text-slate-300"><span>patient_id</span> <span className="text-indigo-400 italic">string</span></div>
                                <div className="flex justify-between text-slate-300"><span>visit_date</span> <span className="text-indigo-400 italic">timestamp</span></div>
                                <div className="flex justify-between text-slate-300"><span>clinic_code</span> <span className="text-indigo-400 italic">int</span></div>
                            </div>
                        </div>
                        <div className="bg-rose-500/5 border border-rose-500/30 rounded-xl p-4">
                            <div className="text-[9px] font-black text-destructive uppercase mb-3">Actual Inbound Stream</div>
                            <div className="space-y-2 font-mono text-[10px]">
                                <div className="flex justify-between text-slate-300"><span>patient_guid</span> <span className="text-rose-400 font-bold">MISSING_KV</span></div>
                                <div className="flex justify-between text-slate-300"><span>visit_date</span> <span className="text-indigo-400 italic">string</span></div>
                                <div className="flex justify-between text-slate-300"><span>fac_id</span> <span className="text-rose-400 font-bold">NEW_FIELD</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-6">
                        <h4 className="text-xs font-black text-white uppercase mb-4 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            Proposed Remediation Plan
                        </h4>
                        <div className="space-y-3 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                <p className="text-xs text-slate-300 leading-relaxed font-medium">Remap <code className="text-indigo-400 bg-indigo-400/10 px-1 rounded">patient_guid</code> to existing <code className="text-white bg-white/10 px-1 rounded">patient_id</code></p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                <p className="text-xs text-slate-300 leading-relaxed font-medium">Cast <code className="text-indigo-400 bg-indigo-400/10 px-1 rounded">visit_date</code> (string) back to timestamp</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                <p className="text-xs text-slate-300 leading-relaxed font-medium">Ignore unexpected <code className="text-indigo-400 bg-indigo-400/10 px-1 rounded">fac_id</code> for current DAG version</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Button className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs h-11 rounded-xl shadow-xl shadow-indigo-600/20">
                                Authorize Schema Patch
                            </Button>
                            <Button variant="outline" className="flex-1 bg-transparent border-white/20 text-white hover:bg-white/10 font-black text-xs h-11 rounded-xl">
                                Escalate to Data Eng
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
