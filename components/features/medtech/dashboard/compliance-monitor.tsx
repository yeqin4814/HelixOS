"use client"

import React from 'react'
import { Card } from "@/components/atomic/card"
import { Gauge } from "lucide-react"

export function ComplianceMonitor() {
    return (
        <Card className="p-8 bg-slate-900/40 border-border/40 flex flex-col gap-6 hover:border-primary/40 transition-all duration-700 shadow-2xl">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-all text-primary">
                <Gauge className="h-6 w-6" />
            </div>
            <div>
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Compliance Drift Monitor</h3>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-2 leading-relaxed">
                    Real-time policy-as-code interceptor monitoring clinical evidence missions for GxP violations.
                </p>
            </div>
            
            <div className="mt-auto space-y-4">
                <div className="flex items-center gap-2">
                    <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-full shadow-[0_0_8px_rgba(var(--primary),0.5)] shadow-primary/50" />
                    </div>
                    <span className="text-[9px] font-black text-primary">100%</span>
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Governance Score: SECURE</span>
            </div>
        </Card>
    )
}
