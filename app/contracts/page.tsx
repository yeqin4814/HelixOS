"use client"

import { useState } from "react"
import { Link as LinkIcon, ShieldAlert, FileJson2, Activity, UserX, Key, FileDigit, Trash2, ShieldCheck, Filter, Download, X, Plus } from "lucide-react"
import dynamic from "next/dynamic"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/atomic/page-header"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

// Dynamic imports for improved page load performance
const ContractGrid = dynamic(() => import("@/components/features/operations/contract-grid").then(mod => mod.ContractGrid), { ssr: false });
const RightToBeForgottenQueue = dynamic(() => import("@/components/features/operations/rtbf-queue").then(mod => mod.RightToBeForgottenQueue), { ssr: false });
const AccessProvisioning = dynamic(() => import("@/components/features/operations/access-provisioning").then(mod => mod.AccessProvisioning), { ssr: false });
const ImmutableAuditLog = dynamic(() => import("@/components/features/operations/immutable-audit-log").then(mod => mod.ImmutableAuditLog), { ssr: false });

export default function ContractsPage() {
    const [activeTab, setActiveTab] = useState<"contracts" | "rtbf" | "access" | "audit">("contracts")
    const feedback = useFeedback()

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8">
            <InlineStatus feedback={feedback.feedback} />
            <PageHeader
                title="Data"
                secondaryTitle="Contract"
                description="Immutable governance agreements, privacy enforcement, and clinical access control."
                badge="SLA: 99.9%"
                badgeVariant="emerald"
                icon={Activity}
                size="compact"
            >
                <div className="flex gap-4">
                    <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-xl p-3 px-4 flex items-center gap-4 group shadow-sm">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform border border-indigo-500/20">
                            <Activity className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-foreground font-mono leading-none">148</div>
                            <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-1">Active</div>
                        </div>
                    </div>
                    <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-xl p-3 px-4 flex items-center gap-4 group shadow-sm">
                        <div className="p-2 bg-rose-500/10 rounded-lg text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform border border-rose-500/20">
                            <ShieldAlert className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-foreground font-mono leading-none">2</div>
                            <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-1">Breaches</div>
                        </div>
                    </div>
                    <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-xl p-3 px-4 flex items-center gap-4 group shadow-sm">
                        <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform border border-amber-500/20">
                            <Trash2 className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-foreground font-mono leading-none">1</div>
                            <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-1">RTBF</div>
                        </div>
                    </div>
                </div>
            </PageHeader>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-px" role="tablist">
                <button
                    role="tab"
                    aria-label="Active Contracts"
                    aria-selected={activeTab === "contracts"}
                    onClick={() => setActiveTab("contracts")}
                    className={cn(
                        "px-4 py-2 border-b-2 text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                        activeTab === "contracts"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground/60 hover:text-foreground hover:border-border"
                    )}
                >
                    <LinkIcon className="h-4 w-4" />
                    Active Contracts
                </button>
                <button
                    role="tab"
                    aria-label="Right to be Forgotten"
                    aria-selected={activeTab === "rtbf"}
                    onClick={() => setActiveTab("rtbf")}
                    className={cn(
                        "px-4 py-2 border-b-2 text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                        activeTab === "rtbf"
                            ? "border-rose-500 text-destructive"
                            : "border-transparent text-muted-foreground/60 hover:text-foreground hover:border-border"
                    )}
                >
                    <UserX className="h-4 w-4" />
                    Right to be Forgotten
                </button>
                <button
                    role="tab"
                    aria-label="Access Provisioning"
                    aria-selected={activeTab === "access"}
                    onClick={() => setActiveTab("access")}
                    className={cn(
                        "px-4 py-2 border-b-2 text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                        activeTab === "access"
                            ? "border-amber-500 text-warning"
                            : "border-transparent text-muted-foreground/60 hover:text-foreground hover:border-border"
                    )}
                >
                    <Key className="h-4 w-4" />
                    Access Provisioning
                </button>
                <button
                    role="tab"
                    aria-label="Immutable Audit Log"
                    aria-selected={activeTab === "audit"}
                    onClick={() => setActiveTab("audit")}
                    className={cn(
                        "px-4 py-2 border-b-2 text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                        activeTab === "audit"
                            ? "border-emerald-500 text-success"
                            : "border-transparent text-muted-foreground/60 hover:text-foreground hover:border-border"
                    )}
                >
                    <FileDigit className="h-4 w-4" />
                    Immutable Audit Log
                </button>
            </div>

            {/* Main Workspace (Views) */}
            <div className="flex-1 overflow-hidden bg-card/70 backdrop-blur-xl border border-border/50 shadow-premium rounded-2xl relative">
                {activeTab === "contracts" && <ContractGrid />}
                {activeTab === "rtbf" && <RightToBeForgottenQueue />}
                {activeTab === "access" && <AccessProvisioning />}
                {activeTab === "audit" && <ImmutableAuditLog />}
            </div>
        </div>
    )
}
