"use client"

import React from "react"
import { Zap, ArrowUp, ArrowDown } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/atomic/card"
import { Progress } from "@/components/atomic/progress"
import { COMPETITORS } from "../constants/competitors"

export function BenchmarkingPanel() {
    return (
        <Card className="bg-slate-900/20 border-slate-800/50 backdrop-blur-xl text-left">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="text-xl font-black text-white italic uppercase tracking-tighter">Competitive Benchmarking</CardTitle>
                    <CardDescription className="text-[10px] uppercase tracking-widest font-black text-slate-500 italic mt-1">Outcome Comparison (ORR/PFS)</CardDescription>
                </div>
                <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-white/5 shadow-inner">
                    <button className="px-6 py-2 text-[10px] font-black uppercase tracking-widest bg-slate-800 text-white rounded-xl shadow-lg">Trial Data</button>
                    <button className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-white transition-colors">Pricing</button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {COMPETITORS.map((comp, idx) => (
                        <div key={idx} className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-500/5">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-6">
                                    <div className="p-4 rounded-2xl bg-slate-800 group-hover:bg-orange-500/10 group-hover:text-orange-500 transition-colors shadow-xl">
                                        <Zap className="w-6 h-6 ml-0.5" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-black text-white italic tracking-tighter uppercase">{comp.name}</h3>
                                        <p className="text-[11px] uppercase font-black tracking-widest text-slate-500 italic">{comp.company} • {comp.phase}</p>
                                    </div>
                                </div>
                                <div className="text-right space-y-1">
                                    <div className="flex items-center justify-end gap-2 text-sm font-black text-success font-mono italic">
                                        {comp.trend === "up" ? <ArrowUp className="w-4 h-4" /> : comp.trend === "down" ? <ArrowDown className="w-4 h-4" /> : null}
                                        {comp.marketShare}
                                    </div>
                                    <p className="text-[9px] uppercase font-black text-slate-600 tracking-widest leading-none">Market Reach</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-12">
                                <div className="space-y-3">
                                    <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 italic tracking-widest">
                                        <span>Efficacy Index</span>
                                        <span className="text-orange-500">{comp.efficacy}%</span>
                                    </div>
                                    <Progress value={comp.efficacy} indicatorClassName="bg-gradient-to-r from-orange-500 to-rose-500" className="h-1 bg-slate-800 rounded-full" />
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 italic tracking-widest">
                                        <span>Safety Score</span>
                                        <span className="text-blue-500">{comp.safety}%</span>
                                    </div>
                                    <Progress value={comp.safety} indicatorClassName="bg-gradient-to-r from-blue-500 to-indigo-500" className="h-1 bg-slate-800 rounded-full" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
