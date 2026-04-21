"use client"

import React from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

export function LiveStreams() {
    return (
        <Card className="bg-slate-900/40 border-slate-800 text-left">
            <CardHeader>
                <CardTitle className="text-sm font-black text-slate-500 uppercase tracking-widest italic flex items-center justify-between">
                    Live RWE Streams
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 p-8">
                {[
                    { title: "FDA Pre-Submission", alert: "Critical", time: "2h ago" },
                    { title: "Conference Abstract Out", alert: "Info", time: "5h ago" },
                    { title: "EMA Phase I Update", alert: "Monitor", time: "1d ago" }
                ].map((stream, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-white/5 pb-6 last:border-0 last:pb-0 hover:translate-x-1 transition-transform group">
                        <div className="space-y-1">
                            <p className="text-[14px] font-black text-slate-200 group-hover:text-white transition-colors uppercase tracking-widest italic">{stream.title}</p>
                            <p className="text-[10px] uppercase tracking-widest text-slate-600 font-black italic">{stream.time}</p>
                        </div>
                        <Badge variant="outline" className={cn(
                            "text-[10px] uppercase font-black tracking-widest px-4 h-6 border-none shadow-sm",
                            stream.alert === "Critical" ? "bg-rose-500 text-white" : "bg-slate-800 text-slate-500"
                        )}>
                            {stream.alert}
                        </Badge>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
