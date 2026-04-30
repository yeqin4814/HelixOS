"use client"

import React from "react"
import { Badge } from "@/components/atomic/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/atomic/table"
import { TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react"

const BUSINESS_INITIATIVES = [
    {
        id: "INIT-001",
        name: "Oncology Drug Launch Alpha",
        domain: "Commercial",
        valueRealized: "$1.2M",
        status: "Active",
        primaryAgent: "The Autonomous Broker",
        description: "Accelerated commercial targeting by providing instant, safe access to Real World Evidence.",
        trend: "positive"
    },
    {
        id: "INIT-002",
        name: "Clinical Trial Site Selection Optimization",
        domain: "R&D",
        valueRealized: "$850K",
        status: "Completed",
        primaryAgent: "The Personal Shopper",
        description: "Mapped trial protocols to high-quality EHR sites, reducing site stand-up time.",
        trend: "positive"
    },
    {
        id: "INIT-003",
        name: "Supply Chain Resilience Program",
        domain: "Supply Chain",
        valueRealized: "$150K",
        status: "At Risk",
        primaryAgent: "The Watchman",
        description: "Real-time monitoring of raw material data feeds from external vendors.",
        trend: "negative"
    },
    {
        id: "INIT-004",
        name: "Global Compliance Harmonization",
        domain: "Governance",
        valueRealized: "$200K",
        status: "Active",
        primaryAgent: "The Sentinel",
        description: "Automated mapping of GDPR and CCPA masking rules across all 15 regions.",
        trend: "neutral"
    }
];

export function BusinessInitiativesTable() {
    return (
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold">Strategic Initiatives</h3>
                    <p className="text-sm text-muted-foreground">Mapping data governance efforts directly to enterprise value creation.</p>
                </div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead>Initiative</TableHead>
                        <TableHead>Domain</TableHead>
                        <TableHead>Primary Agent Acceleration</TableHead>
                        <TableHead className="text-right">Value Realized</TableHead>
                        <TableHead className="w-[100px] text-right">Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {BUSINESS_INITIATIVES.map((initiative) => (
                        <TableRow key={initiative.id}>
                            <TableCell>
                                <div className="font-medium">{initiative.name}</div>
                                <div className="text-xs text-muted-foreground mt-1 line-clamp-1">{initiative.description}</div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="secondary" className="font-normal capitalize">
                                    {initiative.domain}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <span className="text-sm font-medium">{initiative.primaryAgent}</span>
                            </TableCell>
                            <TableCell className="text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                {initiative.valueRealized}
                            </TableCell>
                            <TableCell className="text-right">
                                {initiative.status === "Active" && (
                                    <Badge variant="outline" className="border-blue-500/30 text-blue-600 bg-blue-500/10">Active</Badge>
                                )}
                                {initiative.status === "Completed" && (
                                    <Badge variant="outline" className="border-success/30 text-emerald-600 bg-success/10">Completed</Badge>
                                )}
                                {initiative.status === "At Risk" && (
                                    <Badge variant="outline" className="border-rose-500/30 text-rose-600 bg-rose-500/10">At Risk</Badge>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
