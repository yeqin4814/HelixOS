"use client"
import React, { useState } from "react"
import { cn } from "@/lib/utils"
import { RiskDrillDown } from "@/components/domain/command-center/risk-drill-down"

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
            return "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/15"
        case "Medium":
            return "bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/15"
        case "Low":
            return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/15"
        default:
            return "bg-muted text-muted-foreground"
    }
}

export function RiskHeatmap() {
    const [drillDown, setDrillDown] = useState<{
        isOpen: boolean;
        region: string;
        domain: string;
        risk: string;
    }>({
        isOpen: false,
        region: "",
        domain: "",
        risk: ""
    })

    const handleCellClick = (region: string, domain: string, risk: string) => {
        if (risk === "Low") return; // Only drill down into non-low risk for now
        setDrillDown({
            isOpen: true,
            region,
            domain,
            risk
        })
    }

    return (
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm h-full flex flex-col relative transition-all duration-500 hover:shadow-xl">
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
                                const risk = item?.risk || "Low"
                                return (
                                    <div key={`${region}-${domain}`} className="flex items-center justify-center">
                                        <button
                                            onClick={() => handleCellClick(region, domain, risk)}
                                            className={cn(
                                                "flex w-full items-center justify-center rounded-md border py-2 text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-sm group",
                                                getRiskColor(risk)
                                            )}
                                        >
                                            <span className="group-hover:translate-x-[-2px] transition-transform">{risk}</span>
                                            {risk !== "Low" && <span className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity">→</span>}
                                        </button>
                                    </div>
                                )
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            <RiskDrillDown
                isOpen={drillDown.isOpen}
                onClose={() => setDrillDown(p => ({ ...p, isOpen: false }))}
                region={drillDown.region}
                domain={drillDown.domain}
                risk={drillDown.risk}
            />
        </div>
    )
}
