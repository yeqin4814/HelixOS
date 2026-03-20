"use client"

import React from "react"
import { Badge } from "@/components/ui/badge"

export function BiomarkerHeader() {
    return (
        <div className="flex items-center justify-between space-y-2 text-left mb-4">
            <div>
                <h2 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent italic uppercase tracking-tighter">
                    Biomarker Sentinel
                </h2>
                <p className="text-zinc-500 font-medium italic mt-1">
                    Living knowledge mapping for target-tumor-outcome differentiation.
                </p>
            </div>
            <div className="flex items-center space-x-2">
                <Badge variant="outline" className="bg-cyan-950/20 text-cyan-400 border-cyan-800 animate-pulse font-black text-[10px] uppercase tracking-widest px-4 py-1.5 opacity-80">
                    Nexus Live
                </Badge>
            </div>
        </div>
    )
}
