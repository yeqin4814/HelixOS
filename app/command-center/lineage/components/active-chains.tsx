"use client"

import { Search, GitBranch, ChevronRight, Clock } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { type LineageChain } from "../lineage-data"

interface ActiveChainsProps {
    chains: LineageChain[]
    selectedChainId: string | null
    onSelectChain: (id: string | null) => void
}

export function ActiveChains({ chains, selectedChainId, onSelectChain }: ActiveChainsProps) {
    return (
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                        <GitBranch className="h-4 w-4 text-cyan-600" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold font-heading">Active Chains</h3>
                        <p className="text-[10px] text-muted-foreground">Monitored lineage paths</p>
                    </div>
                </div>
            </div>
            <div className="p-3">
                <div className="relative mb-3">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input placeholder="Search chains..." className="pl-8 h-8 text-xs" />
                </div>
                <div className="space-y-2">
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
                "w-full text-left p-3 rounded-lg border transition-all",
                isSelected
                    ? "border-primary/30 bg-primary/5 ring-1 ring-primary/10"
                    : "border-border hover:border-border/80 hover:bg-muted/30"
            )}
        >
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-muted-foreground">{chain.id}</span>
                <ChainStatusIndicator status={chain.status} />
            </div>

            {/* Mini lineage path */}
            <div className="flex items-center gap-1 mb-2">
                <span className="text-[10px] font-bold text-blue-600 truncate max-w-[80px]">{chain.source.split("(")[0].trim()}</span>
                <ChevronRight className="h-3 w-3 text-muted-foreground/30 shrink-0" />
                <span className="text-[10px] font-bold text-violet-600 truncate max-w-[70px]">{chain.transform}</span>
                <ChevronRight className="h-3 w-3 text-muted-foreground/30 shrink-0" />
                <span className="text-[10px] font-bold text-emerald-600 truncate max-w-[80px]">{chain.target.split(" ").slice(0, 2).join(" ")}</span>
            </div>

            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span>Depth: <span className="font-bold text-foreground">{chain.depth}</span></span>
                <span>Dependents: <span className="font-bold text-foreground">{chain.dependents}</span></span>
                <span className="ml-auto flex items-center gap-1">
                    <Clock className="h-3 w-3" />{chain.lastScan}
                </span>
            </div>
        </button>
    )
}

function ChainStatusIndicator({ status }: { status: LineageChain["status"] }) {
    return (
        <div className="flex items-center gap-1.5">
            <div className={cn(
                "h-1.5 w-1.5 rounded-full",
                status === "healthy" && "bg-emerald-500",
                status === "drift" && "bg-amber-500 animate-pulse",
                status === "broken" && "bg-red-500 animate-pulse",
            )} />
            <span className={cn(
                "text-[9px] font-bold uppercase tracking-wider",
                status === "healthy" && "text-emerald-600",
                status === "drift" && "text-amber-600",
                status === "broken" && "text-red-600",
            )}>
                {status}
            </span>
        </div>
    )
}
