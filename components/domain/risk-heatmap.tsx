"use client"
import React from "react"

import { cn } from "@/lib/utils"

// Mock Data for Heatmap
const riskData = [
    { region: "North America", domain: "Clinical", risk: "Low" },
    { region: "North America", domain: "Commercial", risk: "Medium" },
    { region: "North America", domain: "R&D", risk: "Low" },
    { region: "Europe", domain: "Clinical", risk: "High" },
    { region: "Europe", domain: "Commercial", risk: "Medium" },
    { region: "Europe", domain: "R&D", risk: "High" },
    { region: "APAC", domain: "Clinical", risk: "Medium" },
    { region: "APAC", domain: "Commercial", risk: "Low" },
    { region: "APAC", domain: "R&D", risk: "Medium" },
]

const getRiskColor = (risk: string) => {
    switch (risk) {
        case "High":
            return "bg-destructive/10 text-destructive border-destructive/20"
        case "Medium":
            return "bg-amber-500/10 text-amber-600 border-amber-500/20"
        case "Low":
            return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
        default:
            return "bg-muted text-muted-foreground"
    }
}

export function RiskHeatmap() {
    return (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm h-full flex flex-col">
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <h3 className="font-heading font-semibold text-card-foreground">Global Risk Heatmap</h3>
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive/75 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
                    </span>
                </div>
                <select className="h-8 rounded-md border border-input bg-transparent px-2 text-xs focus:ring-primary/20 transition-all hover:bg-muted/50">
                    <option>Global View</option>
                    <option>Region View</option>
                </select>
            </div>

            <div className="overflow-x-auto no-scrollbar -mx-2 px-2">
                <div className="grid grid-cols-4 gap-x-4 gap-y-3 text-sm flex-grow content-start min-w-[500px]">
                    {/* Headers */}
                    <div className="font-medium text-muted-foreground text-xs uppercase tracking-wider self-end pb-2">Region</div>
                    <div className="text-center font-medium text-muted-foreground text-xs uppercase tracking-wider self-end pb-2">Clinical</div>
                    <div className="text-center font-medium text-muted-foreground text-xs uppercase tracking-wider self-end pb-2">Commercial</div>
                    <div className="text-center font-medium text-muted-foreground text-xs uppercase tracking-wider self-end pb-2">R&D</div>

                    {/* Rows */}
                    {['North America', 'Europe', 'APAC'].map((region) => (
                        <React.Fragment key={region}>
                            <div className="font-medium text-foreground py-2 flex items-center">{region}</div>
                            {['Clinical', 'Commercial', 'R&D'].map((domain) => {
                                const item = riskData.find(d => d.region === region && d.domain === domain)
                                return (
                                    <div key={`${region}-${domain}`} className="flex items-center justify-center">
                                        <div className={cn(
                                            "flex w-full items-center justify-center rounded-md border py-2 text-xs font-semibold transition-all hover:scale-105 cursor-default shadow-sm",
                                            getRiskColor(item?.risk || "Low")
                                        )}>
                                            {item?.risk}
                                        </div>
                                    </div>
                                )
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    )
}
