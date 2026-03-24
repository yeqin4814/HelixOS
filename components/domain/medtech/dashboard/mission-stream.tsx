"use client"

import React from 'react'
import { Card } from "@/components/ui/card"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

import { useMissions } from "./missions-context"

export function MissionStream() {
    const { missions } = useMissions()

    return (
        <Card className="p-8 bg-slate-900/40 border-border/40 flex flex-col gap-6 shadow-2xl">
            <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Mission Stream</h3>
                <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-[9px] font-black border border-border/20">{missions.length}</div>
            </div>
            
            <div className="space-y-4 font-sans">
                {missions.map((m, i) => (
                    <div key={m.id || i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-border/20 group hover:bg-white/10 transition-all cursor-pointer">
                        <div className="flex items-center gap-3">
                            <div className={cn("h-1.5 w-1.5 rounded-full shadow-[0_0_8px]", m.status === "completed" ? "bg-emerald-500 shadow-emerald-500/40" : "bg-primary shadow-primary/40 animate-pulse")} />
                            <div>
                                <p className="text-[10px] font-black text-foreground uppercase tracking-wider">{m.label}</p>
                                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60 mt-1">{m.type}</p>
                            </div>
                        </div>
                        <ArrowRight className="h-3 w-3 text-muted-foreground/0 group-hover:text-primary group-hover:text-muted-foreground/40 transition-all group-hover:translate-x-1" />
                    </div>
                ))}
            </div>
        </Card>
    )
}
