"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"

export function BusinessValueCard() {
    const metrics = [
        { label: "HCP Targeting Accuracy", value: "+18%", trend: "up", context: "vs last quarter" },
        { label: "Field Escalations", value: "-24%", trend: "down", context: "reduction YoY" }, // Down is good for reduction
        { label: "Launch Readiness Score", value: "+12%", trend: "up", context: "avg. per product" },
        { label: "SP/HUB Conversion", value: "+8.5%", trend: "up", context: "patient uplift" },
        { label: "Vendor Scorecard", value: "+15%", trend: "up", context: "data quality index" },
    ]

    return (
        <Card className="h-full">
            <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Business Value Realization</CardTitle>
                <CardDescription>Commercial Impact & ROI Indicators</CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
                <div className="space-y-4">
                    {metrics.map((metric, i) => (
                        <div key={i} className="flex items-center justify-between border-b border-border/40 pb-3 last:border-0 last:pb-0">
                            <div className="space-y-0.5">
                                <span className="text-sm font-medium text-foreground block">{metric.label}</span>
                                <span className="text-xs text-muted-foreground">{metric.context}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className={metric.trend === 'down' ? 'text-emerald-600 font-bold' : 'text-emerald-600 font-bold'}>
                                    {metric.value}
                                </span>
                                {metric.trend === 'up' ? (
                                    <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                    <TrendingDown className="h-3.5 w-3.5 text-emerald-600" />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
