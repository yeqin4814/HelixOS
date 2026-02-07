"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { CheckCircle2, ShieldCheck, Award, Filter, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export default function QualityManagementPage() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 md:grid-cols-4">
                <KPICard
                    title="Trust Score Index"
                    value="94.2"
                    trend="+2.1"
                    trendUp={true}
                    icon={CheckCircle2}
                />
                <KPICard
                    title="Certified Assets"
                    value="842"
                    trend="+12"
                    trendUp={true}
                    icon={Award}
                />
                <KPICard
                    title="Validation Rules"
                    value="2.4k"
                    icon={ShieldCheck}
                />
                <KPICard
                    title="Auto-Remediated"
                    value="128"
                    trend="+14"
                    trendUp={true}
                    icon={Filter}
                />
            </div>

            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold">Certified Assets (Gold Tier)</h2>
                    <div className="flex items-center gap-2">
                        <div className="relative w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search certified assets..." className="pl-9 h-9" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="text-left p-4 font-medium">Asset Name</th>
                                <th className="text-left p-4 font-medium">Trust Score</th>
                                <th className="text-left p-4 font-medium">Certification Date</th>
                                <th className="text-left p-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {[
                                { name: "OBU Oncology Clinical Data", score: 98.4, date: "2024-02-01", status: "Certified" },
                                { name: "US Claims Global Feed", score: 96.2, date: "2024-02-05", status: "Certified" },
                                { name: "HCP Universe Master", score: 89.1, date: "2024-01-28", status: "Validation Pending" },
                            ].map((asset) => (
                                <tr key={asset.name} className="hover:bg-muted/30 transition-colors">
                                    <td className="p-4 font-medium">{asset.name}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                                <div className="h-full bg-primary" style={{ width: `${asset.score}%` }} />
                                            </div>
                                            <span>{asset.score}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-muted-foreground">{asset.date}</td>
                                    <td className="p-4">
                                        <Badge variant={asset.status === "Certified" ? "default" : "secondary"}>
                                            {asset.status}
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
