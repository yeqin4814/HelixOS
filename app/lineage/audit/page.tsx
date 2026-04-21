"use client"

import { useState, useEffect } from "react"
import {
    ShieldCheck,
    ArrowLeft,
    Search,
    Activity,
    AlertCircle,
    CheckCircle2,
    Clock,
    Download,
    Filter,
    LayoutGrid,
    Table as TableIcon
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

export default function LineageAuditPage() {
    const [status, setStatus] = useState<"running" | "done">("running")

    useEffect(() => {
        const timer = setTimeout(() => setStatus("done"), 3500)
        return () => clearTimeout(timer)
    }, [])

    const auditResults = [
        { id: "AUD-1", asset: "Patient_EMR_Source", check: "Schema Consistency", result: "Pass", timestamp: "Today, 10:04 AM" },
        { id: "AUD-2", asset: "Oncology_Gold_Standard", check: "Value Range Integrity", result: "Warning", timestamp: "Today, 10:04 AM" },
        { id: "AUD-3", asset: "Claims_Aggregator", check: "Freshness SLA", result: "Fail", timestamp: "Today, 10:04 AM" },
        { id: "AUD-4", asset: "Clinics_Master_Index", check: "Foreign Key Integrity", result: "Pass", timestamp: "Today, 10:04 AM" },
        { id: "AUD-5", asset: "Sales_Master_Ref", check: "Zero-Row Check", result: "Pass", timestamp: "Today, 10:03 AM" },
    ]

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8 overflow-y-auto w-full max-w-7xl mx-auto pb-20">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-6">
                    <Link href="/lineage" className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:bg-slate-700 rounded-xl transition-colors">
                        <ArrowLeft className="h-5 w-5 text-slate-600 dark:text-slate-400 dark:text-slate-500" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-3">
                            Lineage Health Audit
                            {status === "running" && <Badge className="bg-indigo-500 animate-pulse">Running…</Badge>}
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium">System-wide verification of data integrity across the lineage graph.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-xl font-bold h-11 px-6 gap-2">
                        <Download className="h-4 w-4" />
                        Export Findings
                    </Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold h-11 px-6 shadow-lg shadow-indigo-200">
                        Initiate Global Re-Scan
                    </Button>
                </div>
            </div>

            {/* Progress / Status Block */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 mb-8 shadow-sm">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                    <div className="relative h-32 w-32 shrink-0">
                        <svg className="h-full w-full" viewBox="0 0 36 36">
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="3"
                            />
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="#6366f1"
                                strokeWidth="3"
                                strokeDasharray={status === "running" ? "65, 100" : "100, 100"}
                                className="transition-all duration-[3000ms] ease-out"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{status === "running" ? "65%" : "100%"}</span>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Complete</span>
                        </div>
                    </div>

                    <div className="flex-1 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="text-xl font-black text-slate-900 dark:text-slate-100">42</div>
                                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Checks Passed</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-600 dark:text-amber-400">
                                    <AlertCircle className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="text-xl font-black text-slate-900 dark:text-slate-100">3</div>
                                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Warnings</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl text-rose-600 dark:text-rose-400">
                                    <Activity className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="text-xl font-black text-slate-900 dark:text-slate-100">1</div>
                                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Critical Failures</div>
                                </div>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 dark:text-slate-500">
                            <div className="flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5" />
                                Last scan completed at {new Date().toLocaleTimeString()}
                            </div>
                            <div className="text-indigo-600 dark:text-indigo-400 font-bold">Audit scope: Global 21 CFR Part 11 Dataset Library</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Findings Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
                    <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest">Audit Findings</h3>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="h-8 rounded-lg font-bold text-xs gap-1.5"><Filter className="h-3.5 w-3.5" /> Filter</Button>
                        <Button variant="ghost" size="sm" className="h-8 rounded-lg font-bold text-xs gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> View</Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">ID</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Asset Name</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Verification Check</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Timestamp</th>
                                <th className="px-6 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {auditResults.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50 dark:bg-slate-800/50 transition-colors group">
                                    <td className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500">{row.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{row.asset}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-xs font-medium text-slate-600 dark:text-slate-400 dark:text-slate-500">{row.check}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge className={cn(
                                            "rounded-md px-2 py-0.5 text-[10px] font-black tracking-tighter uppercase",
                                            row.result === "Pass" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none" :
                                                row.result === "Warning" ? "bg-amber-100 text-amber-700 hover:bg-amber-100 border-none" :
                                                    "bg-rose-100 text-rose-700 hover:bg-rose-100 border-none"
                                        )}>
                                            {row.result}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-medium text-slate-500 dark:text-slate-400 dark:text-slate-500">{row.timestamp}</td>
                                    <td className="px-6 py-4 text-right">
                                        <Button variant="ghost" size="sm" className="h-8 rounded-lg font-bold text-xs text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            Details →
                                        </Button>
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
