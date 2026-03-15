"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { DataContract, MOCK_CONTRACTS } from "@/lib/contract-data"
import { Link2, AlertTriangle, CheckCircle2, Search, ArrowRight, ShieldAlert, FileJson2, Clock, Database, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

function ContractTypeBadge({ type }: { type: DataContract["type"] }) {
    let icon = <FileJson2 className="h-3.5 w-3.5" />
    let color = "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"

    if (type === "Freshness") {
        icon = <Clock className="h-3.5 w-3.5" />
        color = "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
    } else if (type === "Volume") {
        icon = <Database className="h-3.5 w-3.5" />
        color = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
    }

    return (
        <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold", color)}>
            {icon}
            {type}
        </div>
    )
}

function StatusBadge({ status }: { status: DataContract["status"] }) {
    if (status === "Active") {
        return <div className="inline-flex items-center gap-1.5 text-emerald-600 text-xs font-semibold"><CheckCircle2 className="h-4 w-4" /> Active</div>
    }
    if (status === "Breached") {
        return <div className="inline-flex items-center gap-1.5 text-rose-600 text-xs font-semibold"><ShieldAlert className="h-4 w-4" /> Breached</div>
    }
    return <div className="inline-flex items-center gap-1.5 text-slate-500 text-xs font-semibold"><Clock className="h-4 w-4" /> {status}</div>
}

function AdherenceBar({ score }: { score: number }) {
    const isDanger = score < 95
    const isWarning = score >= 95 && score < 99

    return (
        <div className="w-full flex items-center gap-3">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden border border-border/50">
                <div
                    className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isDanger ? "bg-rose-500" : isWarning ? "bg-amber-500" : "bg-emerald-500"
                    )}
                    style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
                />
            </div>
            <div className={cn(
                "text-xs font-mono font-bold w-12 text-right",
                isDanger ? "text-rose-600" : isWarning ? "text-amber-600" : "text-emerald-600"
            )}>
                {score}%
            </div>
        </div>
    )
}

export function ContractGrid() {
    const [contracts, setContracts] = useState(MOCK_CONTRACTS)
    const [searchQuery, setSearchQuery] = useState("")
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const filteredContracts = contracts.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.producerSystem.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.consumerSystem.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="bg-card/50 backdrop-blur-md border border-border shadow-sm rounded-2xl overflow-hidden flex flex-col h-full">
            {/* Toolbar */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search contracts…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-72 transition-all shadow-sm"
                        />
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-card border border-border text-foreground text-sm font-semibold rounded-xl shadow-sm hover:bg-muted transition-colors flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-rose-500" /> Show Breached
                    </button>
                </div>
            </div>

            {/* Grid Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b border-border bg-card/80">
                <div className="col-span-3">Contract Definition</div>
                <div className="col-span-1">Type</div>
                <div className="col-span-3">Data Flow (Producer → Consumer)</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-3">30-Day Adherence Target</div>
                <div className="col-span-1 text-right">Details</div>
            </div>

            {/* Grid Body */}
            <div className="flex-1 overflow-y-auto w-full">
                <div className="divide-y divide-border/50">
                    {filteredContracts.map((contract) => {
                        const isExpanded = expandedId === contract.id
                        return (
                            <div key={contract.id} className="group">
                                {/* Main Row */}
                                <div
                                    className={cn(
                                        "grid grid-cols-12 gap-4 px-6 py-4 items-center cursor-pointer transition-colors hover:bg-muted/40",
                                        isExpanded && "bg-muted/60"
                                    )}
                                    onClick={() => setExpandedId(isExpanded ? null : contract.id)}
                                >
                                    <div className="col-span-3 pr-4">
                                        <div className="font-bold text-foreground truncate">{contract.title}</div>
                                        <div className="text-[10px] text-muted-foreground/60 truncate mt-1 font-mono">{contract.id}</div>
                                    </div>
                                    <div className="col-span-1">
                                        <ContractTypeBadge type={contract.type} />
                                    </div>
                                    <div className="col-span-3 flex items-center gap-2">
                                        <div className="bg-muted px-2 py-1 flex-1 rounded text-[10px] font-bold text-muted-foreground truncate text-center border border-border">{contract.producerSystem}</div>
                                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                                        <div className="bg-muted px-2 py-1 flex-1 rounded text-[10px] font-bold text-muted-foreground truncate text-center border border-border">{contract.consumerSystem}</div>
                                    </div>
                                    <div className="col-span-1">
                                        <StatusBadge status={contract.status} />
                                    </div>
                                    <div className="col-span-3 pr-8">
                                        <AdherenceBar score={contract.adherenceScore} />
                                    </div>
                                    <div className="col-span-1 flex justify-end">
                                        <button className={cn(
                                            "p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all",
                                            isExpanded && "bg-slate-200 text-slate-900 rotate-180"
                                        )}>
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Details Row */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden bg-muted/20 border-t border-border/50"
                                        >
                                            <div className="px-6 py-6 pl-[30%]">
                                                <div className="p-5 bg-card border border-border rounded-xl shadow-premium">
                                                    <h4 className="text-sm font-bold text-foreground mb-2">Contract Terms & SLAs</h4>
                                                    <p className="text-sm text-muted-foreground mb-4">{contract.description}</p>

                                                    <div className="space-y-2">
                                                        <div className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest mb-3">Enforcement Thresholds</div>
                                                        {contract.thresholds.map((threshold, idx) => (
                                                            <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-muted-foreground bg-muted/30 px-3 py-2 rounded-lg border border-border/50">
                                                                <div className="h-1.5 w-1.5 rounded-full bg-primary/40" />
                                                                {threshold}
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <div className="mt-5 pt-5 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider">
                                                        <div>Created: {contract.createdAt}</div>
                                                        <div>Validation: <span className="text-foreground">{contract.lastValidatedAt}</span></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
