"use client"

import React from "react"
import { Badge } from "@/components/atomic/badge"

export function BiomarkerHeader() {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 text-left">
            <div className="space-y-1">
                <h2 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-muted-foreground bg-clip-text text-transparent uppercase">
                    Biomarker Sentinel
                </h2>
                <p className="text-muted-foreground font-medium text-sm">
                    Living knowledge mapping for target-tumor-outcome differentiation.
                </p>
            </div>
            <div className="flex items-center">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold text-[10px] uppercase tracking-widest px-4 py-1.5">
                    Nexus Live
                </Badge>
            </div>
        </div>
    )
}
