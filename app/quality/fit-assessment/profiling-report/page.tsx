"use client";

import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { ScrollArea } from "@/components/atomic/scroll-area";
import { ChevronLeft, Share2, Filter, AlertTriangle, ShieldAlert, CheckCircle, Search, BarChart3, Database } from "lucide-react";
import Link from "next/link";

// Mock Profiling Data
const MOCK_PROFILE = {
    tableName: "RWD_CLAIMS_2024",
    rowCount: 14500000,
    qualityScore: 72,
    columns: [
        { name: "claim_id", type: "VARCHAR", nullRate: 0, uniqueScore: 100, phi: false },
        { name: "patient_id", type: "VARCHAR", nullRate: 0, uniqueScore: 85, phi: true, risk: "PHI (Pseudo)" },
        { name: "diagnosis_code", type: "VARCHAR", nullRate: 15.2, uniqueScore: 12, phi: false },
        { name: "procedure_code", type: "VARCHAR", nullRate: 5.4, uniqueScore: 8, phi: false },
        { name: "service_date", type: "DATE", nullRate: 0, uniqueScore: 60, phi: false },
        { name: "paid_amount", type: "DECIMAL", nullRate: 0.1, uniqueScore: 40, phi: false },
        { name: "provider_npi", type: "VARCHAR", nullRate: 2.1, uniqueScore: 25, phi: true, risk: "Provider Privacy" },
    ],
    alerts: [
        { id: 1, type: "CRITICAL", message: "High Null Rate (15.2%) in 'diagnosis_code'", column: "diagnosis_code" },
        { id: 2, type: "WARNING", message: "Potential Re-identification risk in 'patient_id' + 'service_date'", column: "patient_id" },
        { id: 3, type: "INFO", message: "Data spans 2020-2024 (Good temporal coverage)", column: "service_date" },
    ],
    sampleData: [
        { id: "CLM-901", pat: "P-882", dx: "E11.9", proc: "99213", date: "2024-01-12", amt: 125.00, prov: "1234567890" },
        { id: "CLM-902", pat: "P-119", dx: null, proc: "36415", date: "2024-01-12", amt: 15.00, prov: "1234567890" },
        { id: "CLM-903", pat: "P-442", dx: "I10", proc: "99214", date: "2024-01-13", amt: 210.50, prov: "9876543210" },
        { id: "CLM-904", pat: "P-882", dx: "E11.9", proc: null, date: "2024-01-15", amt: 0.00, prov: "1234567890" },
        { id: "CLM-905", pat: "P-331", dx: "J01.90", proc: "99203", date: "2024-01-15", amt: 180.00, prov: "1122334455" },
    ]
};

export default function ProfilingReportPage() {
    return (
        <div className="h-full w-full bg-slate-50 dark:bg-slate-800/50 dark:bg-slate-950 overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 dark:border-slate-800 px-6 py-4 flex justify-between items-center shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <Link href="/quality/fit-assessment">
                        <Button variant="ghost" size="icon" className="text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:text-slate-200 dark:hover:text-white">
                            <ChevronLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-200 dark:text-white">Data Profiling Report</h1>
                            <Badge variant={MOCK_PROFILE.qualityScore > 80 ? "default" : "destructive"} className="ml-2">
                                Score: {MOCK_PROFILE.qualityScore}/100
                            </Badge>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 dark:text-slate-500 font-mono mt-0.5">{MOCK_PROFILE.tableName} • {MOCK_PROFILE.rowCount.toLocaleString()} Rows</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="hidden md:flex gap-2 text-slate-600 dark:text-slate-400 dark:text-slate-500">
                        <Share2 className="h-4 w-4" />
                        Share
                    </Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                        <ShieldAlert className="mr-2 h-4 w-4" />
                        Mask PHI
                    </Button>
                </div>
            </div>

            <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">

                {/* 1. Sentinel Alerts Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {MOCK_PROFILE.alerts.map((alert) => (
                        <div key={alert.id} className={`p-4 rounded-lg border flex gap-3 ${alert.type === 'CRITICAL' ? 'bg-red-50 dark:bg-red-950/30 border-red-200 text-red-900 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200' :
                            alert.type === 'WARNING' ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50 text-amber-900 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-200' :
                                'bg-blue-50 dark:bg-blue-950/30 border-blue-200 text-blue-900 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200'
                            }`}>
                            <div className="mt-0.5">
                                {alert.type === 'CRITICAL' && <ShieldAlert className="h-5 w-5" />}
                                {alert.type === 'WARNING' && <AlertTriangle className="h-5 w-5" />}
                                {alert.type === 'INFO' && <Search className="h-5 w-5" />}
                            </div>
                            <div>
                                <h4 className="font-bold text-sm tracking-wide">{alert.type} ALERT</h4>
                                <p className="text-sm mt-1 leading-snug opacity-90">{alert.message}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 2. Column Analysis Grid */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 dark:text-white mb-4 flex items-center gap-2">
                        <Database className="h-5 w-5 text-indigo-500" />
                        Column Analysis
                    </h3>
                    <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-700 dark:border-slate-800 text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-3">Column Name</th>
                                    <th className="px-6 py-3">Type</th>
                                    <th className="px-6 py-3">Null Rate</th>
                                    <th className="px-6 py-3">Uniqueness</th>
                                    <th className="px-6 py-3">PHI Scanner</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {MOCK_PROFILE.columns.map((col) => (
                                    <tr key={col.name} className="hover:bg-slate-50 dark:bg-slate-800/50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300 dark:text-slate-200 font-mono">{col.name}</td>
                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 dark:text-slate-500">{col.type}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                    <div className={`h-full ${col.nullRate > 5 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(col.nullRate, 100)}%` }}></div>
                                                </div>
                                                <span className={`${col.nullRate > 5 ? 'text-red-600 font-bold' : 'text-slate-500'}`}>{col.nullRate}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 dark:text-slate-500">{col.uniqueScore}%</td>
                                        <td className="px-6 py-4">
                                            {col.phi ? (
                                                <Badge variant="destructive" className="flex w-fit items-center gap-1">
                                                    <ShieldAlert className="h-3 w-3" />
                                                    {col.risk}
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="border-emerald-200 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 dark:bg-emerald-900/10 dark:border-emerald-800 dark:text-emerald-400">
                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                    Safe
                                                </Badge>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 3. Sample Data Preview */}
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 dark:text-white mb-4 flex items-center gap-2">
                        <Search className="h-5 w-5 text-indigo-500" />
                        Sample Data (First 5 Rows)
                    </h3>
                    <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm overflow-hidden">
                        <ScrollArea className="w-full whitespace-nowrap">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 dark:bg-slate-800/50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-700 dark:border-slate-800 text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase text-xs font-semibold">
                                    <tr>
                                        {MOCK_PROFILE.columns.map(c => (
                                            <th key={c.name} className="px-6 py-3">{c.name}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {MOCK_PROFILE.sampleData.map((row: any, i) => (
                                        <tr key={i} className="hover:bg-slate-50 dark:bg-slate-800/50 dark:hover:bg-slate-800/50">
                                            <td className="px-6 py-3 font-mono text-slate-600 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500">{row.id}</td>
                                            <td className="px-6 py-3 text-indigo-600 dark:text-indigo-400 font-medium">{row.pat}</td>
                                            <td className={`px-6 py-3 ${!row.dx ? 'bg-red-50 dark:bg-red-950/30 text-red-600 font-bold' : 'text-slate-600'}`}>{row.dx || 'NULL'}</td>
                                            <td className="px-6 py-3 text-slate-600 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500">{row.proc || 'NULL'}</td>
                                            <td className="px-6 py-3 text-slate-600 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500">{row.date}</td>
                                            <td className="px-6 py-3 text-slate-600 dark:text-slate-400 dark:text-slate-500 font-mono">${row.amt.toFixed(2)}</td>
                                            <td className="px-6 py-3 text-slate-500 dark:text-slate-400 dark:text-slate-500 font-mono text-xs">{row.prov}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </ScrollArea>
                    </div>
                </div>

            </div>
        </div>
    );
}
