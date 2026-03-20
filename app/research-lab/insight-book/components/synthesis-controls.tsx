"use client"

import React from "react"
import { Zap, History } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

export function SynthesisControls() {
    return (
        <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl relative overflow-hidden group text-left">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Zap className="w-32 h-32 text-emerald-500 group-hover:scale-125 transition-transform duration-1000" />
            </div>
            
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-3 font-black text-white italic uppercase tracking-tighter relative z-10">
                    <Zap className="w-5 h-5 text-emerald-500 animate-pulse outline-none" />
                    Synthesis Controls
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-10 relative z-10 p-10">
                <div className="space-y-6">
                    <div className="space-y-3">
                        <p className="text-[10px] text-zinc-600 uppercase font-black italic tracking-widest leading-none">Dossier Depth</p>
                        <div className="flex gap-3">
                            <Button size="sm" className="flex-1 bg-zinc-950 hover:bg-zinc-900 text-zinc-500 border-zinc-800 shadow-inner h-10 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all">Concise</Button>
                            <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500/50 shadow-2xl shadow-emerald-500/20 h-10 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all hover:scale-105 active:scale-95">Comp.</Button>
                            <Button size="sm" className="flex-1 bg-zinc-950 hover:bg-zinc-900 text-zinc-500 border-zinc-800 h-10 text-[9px] font-black uppercase tracking-widest rounded-xl shadow-inner transition-all">Full</Button>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <p className="text-[10px] text-zinc-600 uppercase font-black italic tracking-widest leading-none">Target Stakeholder</p>
                        <select className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-4 text-xs text-zinc-300 font-black italic uppercase tracking-tighter focus:outline-none focus:border-emerald-500 shadow-inner appearance-none relative group cursor-pointer hover:bg-black transition-colors">
                            <option>Portfolio Review Board (PRB)</option>
                            <option>Investigational New Drug (IND) Team</option>
                            <option>Commercial Strategy Lead</option>
                            <option>Chief Scientific Officer</option>
                        </select>
                    </div>
                </div>

                <div className="p-8 rounded-[2rem] bg-black border border-white/5 space-y-8 shadow-inner group-hover:shadow-[0_0_50px_rgba(16,185,129,0.05)] transition-all">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-zinc-600 uppercase font-black italic tracking-widest leading-none">Nexus Integrity</span>
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30 text-[9px] font-black italic uppercase tracking-widest px-4 py-1.5 rounded-xl animate-pulse">Verified</Badge>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm font-black italic tracking-tighter leading-none italic">
                            <span className="text-zinc-600">Cross-Module Alignment</span>
                            <span className="text-white">94%</span>
                        </div>
                        <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden shadow-inner">
                            <div className="h-full w-[94%] bg-gradient-to-r from-emerald-600 to-emerald-400 group-hover:w-[98%] transition-all duration-1000 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                        </div>
                    </div>
                    <p className="text-[10px] text-zinc-800 leading-relaxed uppercase font-black tracking-tighter text-center italic hover:text-zinc-700 transition-colors">
                        Knowledge Graph synchronized with 5 modules.
                    </p>
                </div>

                <Button className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 gap-3 font-black h-12 text-[10px] uppercase tracking-widest rounded-2xl shadow-xl transition-all hover:-translate-y-1 active:scale-95">
                    <History className="w-4 h-4" />
                    View History
                </Button>
            </CardContent>
        </Card>
    )
}
