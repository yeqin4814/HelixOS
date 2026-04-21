"use client"

import React from "react"
import { Sparkles, Map } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"

export function StrategicForesight() {
    return (
        <Card className="bg-gradient-to-br from-orange-500/20 via-black to-slate-950 border-orange-500/30 backdrop-blur-xl group shadow-2xl overflow-hidden relative text-left">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles className="w-32 h-32 text-orange-400 group-hover:scale-125 transition-transform duration-1000" />
            </div>
            
            <CardHeader>
                <CardTitle className="text-base font-black text-orange-500 uppercase tracking-widest flex items-center gap-3 italic">
                    <Sparkles className="w-5 h-5 animate-pulse" /> Strategic Foresight
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-10 relative z-10 p-8">
                <div className="space-y-3">
                    <h4 className="text-lg font-black text-white uppercase italic tracking-tighter">Optimal Launch Window</h4>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed italic">
                        Competitor <span className="text-orange-500 font-black">Zenith-01</span> has delayed Phase IIb results. 
                        Strategic opening in Q4 2026 for high-risk cohorts.
                    </p>
                </div>
                
                <div className="p-8 rounded-[2rem] bg-orange-500/5 border border-orange-500/10 space-y-6 shadow-inner">
                    <h5 className="text-[10px] font-black text-orange-500 uppercase tracking-widest leading-none">Recommended Actions</h5>
                    <div className="space-y-4">
                        {[
                            "Accelerate POC-II enrollment",
                            "Pivot branding to Safety-First",
                            "Engage specific EU Payer groups"
                        ].map((action, i) => (
                            <div key={i} className="flex items-center gap-4 text-xs font-black text-slate-300 italic group/item">
                                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)] transition-transform group-hover/item:scale-150" />
                                {action}
                            </div>
                        ))}
                    </div>
                </div>

                <Button className="w-full bg-orange-500 text-black hover:bg-orange-400 font-black uppercase text-[10px] tracking-widest h-14 rounded-2xl group-hover:scale-105 transition-transform shadow-xl shadow-orange-950/20">
                    Open Strategy Map <Map className="ml-3 w-4 h-4" />
                </Button>
            </CardContent>
        </Card>
    )
}
