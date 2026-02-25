"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { CheckCircle2, ShieldCheck, Award, Filter, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export default function QualitySubPage() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 md:grid-cols-4">
                <KPICard
                    title="Trust Score Index"
                    value="94.2"
                    trend="+2.1"
                    trendUp={true}
                    icon={<CheckCircle2 className="h-4 w-4" />}
                />
                <KPICard
                    title="Certified Assets"
                    value="842"
                    trend="+12"
                    trendUp={true}
                    icon={<Award className="h-4 w-4" />}
                />
                <KPICard
                    title="Validation Rules"
                    value="2.4k"
                    icon={<ShieldCheck className="h-4 w-4" />}
                />
                <KPICard
                    title="Auto-Remediated"
                    value="128"
                    trend="+14"
                    trendUp={true}
                    icon={<Filter className="h-4 w-4" />}
                />
            </div>

            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold font-heading">Automated DQ Management</h2>
                    <div className="flex items-center gap-2">
                        <div className="relative w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                name="quality-search"
                                aria-label="Search certified assets"
                                placeholder="Search certified assets…"
                                className="pl-9 h-9"
                            />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="text-left p-4 font-medium uppercase tracking-wider text-xs">Asset Name</th>
                                <th className="text-left p-4 font-medium uppercase tracking-wider text-xs">Trust Score</th>
                                <th className="text-left p-4 font-medium uppercase tracking-wider text-xs">Certification</th>
                                <th className="text-left p-4 font-medium uppercase tracking-wider text-xs">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {[
                                { name: "OBU Oncology Clinical Data", score: 98.4, date: "2024-02-01", status: "Certified" },
                                { name: "US Claims Global Feed", score: 96.2, date: "2024-02-05", status: "Certified" },
                                { name: "HCP Universe Master", score: 89.1, date: "2024-01-28", status: "Validation" },
                            ].map((asset) => (
                                <tr key={asset.name} className="hover:bg-muted/30 transition-colors group">
                                    <td className="p-4 font-medium group-hover:text-primary transition-colors">{asset.name}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                                <div className="h-full bg-primary" style={{ width: `${asset.score}%` }} />
                                            </div>
                                            <span className="font-mono text-xs font-semibold">{asset.score}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-muted-foreground">{asset.date}</td>
                                    <td className="p-4">
                                        <Badge variant={asset.status === "Certified" ? "default" : "outline"} className={cn(asset.status === "Certified" && "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/20")}>
                                            {asset.status === "Certified" ? "Certified" : "Under Validation"}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
