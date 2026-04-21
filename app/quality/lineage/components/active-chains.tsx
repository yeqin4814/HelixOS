"use client"

import { Search, GitBranch, ChevronRight, Clock } from "lucide-react"
import { Input } from "@/components/atomic/input"
import { cn } from "@/lib/utils"
import { type LineageChain } from "../lineage-data"

interface ActiveChainsProps {
    chains: LineageChain[]
    selectedChainId: string | null
    onSelectChain: (id: string | null) => void
}

export function ActiveChains({ chains, selectedChainId, onSelectChain }: ActiveChainsProps) {
    return (
        <div className="rounded-2xl border border-border/50 bg-card/50 backdrop-blur-xl overflow-hidden shadow-premium">
            <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                        <GitBranch className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black font-heading uppercase tracking-wider">Active Chains</h3>
                        <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-tight">Monitored lineage paths</p>
                    </div>
                </div>
            </div>
            <div className="p-3">
                <div className="relative mb-4">
                    <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-muted-foreground/40" />
                    <Input 
                        placeholder="Search chains…" 
                        className="pl-9 h-10 text-[11px] bg-background/40 border-border/50 rounded-xl focus:ring-primary/20" 
                    />
                </div>
                <div className="space-y-3">
                    {chains.map((chain) => (
                        <ChainCard
                            key={chain.id}
                            chain={chain}
                            isSelected={selectedChainId === chain.id}
                            onToggle={() => onSelectChain(selectedChainId === chain.id ? null : chain.id)}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

/* ─── Single chain card ─── */

function ChainCard({ chain, isSelected, onToggle }: { chain: LineageChain; isSelected: boolean; onToggle: () => void }) {
    return (
        <button
            onClick={onToggle}
            className={cn(
                "w-full text-left p-4 rounded-xl border transition-all duration-300 group hover:shadow-md",
                isSelected
                    ? "border-primary/40 bg-primary/10 ring-1 ring-primary/20 shadow-premium translate-x-1"
                    : "border-border/50 bg-muted/20 hover:bg-muted/40 hover:border-border"
            )}
        >
            <div className="flex items-center justify-between mb-3">
                <span className="text-[9px] font-mono font-bold text-muted-foreground/60 uppercase tracking-widest">{chain.id}</span>
                <ChainStatusIndicator status={chain.status} />
            </div>

            {/* Mini lineage path */}
            <div className="flex items-center gap-2 mb-4 bg-background/30 p-2 rounded-lg border border-border/30">
                <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 truncate max-w-[80px] uppercase">{chain.source.split("(")[0].trim()}</span>
                <ChevronRight className="h-3 w-3 text-muted-foreground/20 shrink-0" />
                <span className="text-[10px] font-black text-violet-600 dark:text-violet-400 truncate max-w-[70px] uppercase">{chain.transform}</span>
                <ChevronRight className="h-3 w-3 text-muted-foreground/20 shrink-0" />
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 truncate max-w-[80px] uppercase">{chain.target.split(" ").slice(0, 2).join(" ")}</span>
            </div>

            <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground/60">
                <span className="flex items-center gap-1.5">
                    <span className="text-[8px] uppercase tracking-widest bg-muted/50 px-1 rounded">DP</span>
                    <span className="text-foreground">{chain.depth}</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="text-[8px] uppercase tracking-widest bg-muted/50 px-1 rounded">DEP</span>
                    <span className="text-foreground">{chain.dependents}</span>
                </span>
                <span className="ml-auto flex items-center gap-1.5 italic font-medium">
                    <Clock className="h-3 w-3 opacity-40" />{chain.lastScan}
                </span>
            </div>
        </button>
    )
}

function ChainStatusIndicator({ status }: { status: LineageChain["status"] }) {
    return (
        <div className="flex items-center gap-2 bg-background/40 px-2 py-0.5 rounded-full border border-border/50">
            <div className={cn(
                "h-1.5 w-1.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]",
                status === "healthy" && "bg-emerald-500 shadow-emerald-500/50",
                status === "drift" && "bg-amber-500 shadow-amber-500/50 animate-pulse",
                status === "broken" && "bg-red-500 shadow-red-500/50 animate-pulse",
            )} />
            <span className={cn(
                "text-[8px] font-black uppercase tracking-widest",
                status === "healthy" && "text-emerald-600 dark:text-emerald-400",
                status === "drift" && "text-amber-600 dark:text-amber-400",
                status === "broken" && "text-red-600 dark:text-red-400",
            )}>
                {status}
            </span>
        </div>
    )
}
