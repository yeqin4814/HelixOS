"use client"

import React from "react"
import { TrendingUp } from "lucide-react"
import { Button } from "@/components/atomic/button"
import Link from "next/link"

export function HubHeader() {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 text-left">
            <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-black uppercase tracking-[0.2em]">
                    <TrendingUp className="w-3 h-3" />
                    Competitive Intelligence Hub
                </div>
                <h1 className="text-4xl font-black tracking-tight text-white leading-tight uppercase tracking-tighter italic">
                    Landscape <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">Mapper</span>
                </h1>
                <p className="text-slate-400 max-w-xl text-sm font-medium italic">
                    Real-time efficacy benchmarking and market strategy orchestration. 
                    Inform go/no-go decisions with validated competitive insights.
                </p>
            </div>
            
            <div className="flex items-center gap-4">
                <Button asChild variant="outline" className="bg-fuchsia-900/40 border-fuchsia-500/30 text-fuchsia-200 hover:text-white hover:bg-fuchsia-800/40 font-bold uppercase tracking-widest text-[10px] px-6 h-12 rounded-lg">
                    <Link href="/research-lab/campaigns/foresight-mock">Foresight Mockups</Link>
                </Button>
                <Button variant="outline" className="bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 font-bold uppercase tracking-widest text-[10px] px-6 h-12 rounded-lg">
                    Export Report
                </Button>
                <Button className="bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest text-[10px] px-6 h-12 rounded-lg shadow-xl shadow-orange-500/20">
                    Add Competitor
                </Button>
            </div>
        </div>
    )
}
