"use client"

import { useState } from "react"
import { Link as LinkIcon, ShieldAlert, FileJson2, Activity, UserX, Key, FileDigit, Trash2 } from "lucide-react"
import { ContractGrid } from "@/components/domain/operations/contract-grid"
import { RightToBeForgottenQueue } from "@/components/domain/operations/rtbf-queue"
import { AccessProvisioning } from "@/components/domain/operations/access-provisioning"
import { ImmutableAuditLog } from "@/components/domain/operations/immutable-audit-log"
import { cn } from "@/lib/utils"

export default function ContractsPage() {
    const [activeTab, setActiveTab] = useState<"contracts" | "rtbf" | "access" | "audit">("contracts")

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-heading font-black tracking-tight flex items-center gap-3 text-slate-900 dark:text-slate-100">
                        <LinkIcon className="h-8 w-8 text-indigo-500" />
                        Contract, Compliance & Access Gateway
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-2 font-medium">Monitor active data agreements, privacy queue (RTBF), provision access, and audit logs.</p>
                </div>

                {/* Rollup Metrics */}
                <div className="flex gap-4">
                    <div className="bg-indigo-50 border border-indigo-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600 dark:text-indigo-400">
                            <Activity className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-indigo-950 font-mono leading-none">148</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600/80 mt-1">Active Contracts</div>
                        </div>
                    </div>
                    <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-rose-100 rounded-lg text-rose-600 dark:text-rose-400">
                            <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-rose-950 font-mono leading-none">2</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600/80 mt-1">SLA Breaches</div>
                        </div>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100/50 rounded-xl p-3 px-4 flex items-center gap-4">
                        <div className="p-2 bg-amber-100 rounded-lg text-amber-600 dark:text-amber-400">
                            <Trash2 className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-amber-950 font-mono leading-none">1</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600/80 mt-1">Pending RTBF</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-px" role="tablist">
                <button
                    role="tab"
                    aria-label="Active Contracts"
                    aria-selected={activeTab === "contracts"}
                    onClick={() => setActiveTab("contracts")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "contracts" ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                >
                    <LinkIcon className="h-4 w-4" />
                    Active Contracts
                </button>
                <button
                    role="tab"
                    aria-label="Right to be Forgotten"
                    aria-selected={activeTab === "rtbf"}
                    onClick={() => setActiveTab("rtbf")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "rtbf" ? "border-rose-500 text-rose-600 dark:text-rose-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                >
                    <UserX className="h-4 w-4" />
                    Right to be Forgotten
                </button>
                <button
                    role="tab"
                    aria-label="Access Provisioning"
                    aria-selected={activeTab === "access"}
                    onClick={() => setActiveTab("access")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "access" ? "border-amber-500 text-amber-600 dark:text-amber-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                >
                    <Key className="h-4 w-4" />
                    Access Provisioning
                </button>
                <button
                    role="tab"
                    aria-label="Immutable Audit Log"
                    aria-selected={activeTab === "audit"}
                    onClick={() => setActiveTab("audit")}
                    className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "audit" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                >
                    <FileDigit className="h-4 w-4" />
                    Immutable Audit Log
                </button>
            </div>

            {/* Main Workspace (Views) */}
            <div className="flex-1 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl relative">
                {activeTab === "contracts" && <ContractGrid />}
                {activeTab === "rtbf" && <RightToBeForgottenQueue />}
                {activeTab === "access" && <AccessProvisioning />}
                {activeTab === "audit" && <ImmutableAuditLog />}
            </div>
        </div>
    )
}
