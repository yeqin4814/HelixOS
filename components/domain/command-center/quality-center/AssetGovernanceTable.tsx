"use client"

import React, { useState } from "react"
import { Search, Filter, ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { MOCK_CERTIFIED_ASSETS, CertifiedAsset } from "@/lib/quality-data"
import { motion, AnimatePresence } from "framer-motion"

export function AssetGovernanceTable() {
    const [search, setSearch] = useState("")

    const filteredAssets = MOCK_CERTIFIED_ASSETS.filter(a =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.domain.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div className="flex flex-col">
                    <h2 className="text-xl font-bold font-heading text-wrap-balance">Certified Asset Inventory</h2>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold text-wrap-balance">Governance & Trust Compliance</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative group w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <Input
                            placeholder="Filter by name or domain…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 h-10 rounded-xl bg-background/50 backdrop-blur-sm transition-all shadow-sm focus-visible:ring-1 focus-visible:ring-primary border-border/50"
                        />
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-border bg-card/70 backdrop-blur-xl overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-muted/50 border-b border-border">
                            <th className="text-left p-4 font-bold uppercase tracking-wider text-[10px] text-muted-foreground/60">Asset Identity</th>
                            <th className="text-left p-4 font-bold uppercase tracking-wider text-[10px] text-muted-foreground/60">Domain</th>
                            <th className="text-left p-4 font-bold uppercase tracking-wider text-[10px] text-muted-foreground/60">Health Index</th>
                            <th className="text-left p-4 font-bold uppercase tracking-wider text-[10px] text-muted-foreground/60">Status</th>
                            <th className="text-right p-4 font-bold uppercase tracking-wider text-[10px] text-muted-foreground/60">Validation</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                        <AnimatePresence mode="popLayout">
                            {filteredAssets.map((asset) => (
                                <motion.tr
                                    key={asset.id}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="hover:bg-blue-50/30 transition-colors group cursor-default"
                                >
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-foreground group-hover:text-primary transition-colors">{asset.name}</span>
                                            <span className="text-[10px] text-muted-foreground/60 font-mono tracking-tighter uppercase">{asset.id}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <Badge variant="outline" className="text-[10px] bg-muted/50 text-muted-foreground border-border">
                                            {asset.domain}
                                        </Badge>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${asset.score}%` }}
                                                    transition={{ duration: 1, delay: 0.2 }}
                                                    className={cn(
                                                        "h-full rounded-full",
                                                        asset.score > 90 ? "bg-emerald-500" : asset.score > 80 ? "bg-blue-500" : "bg-amber-500"
                                                    )}
                                                />
                                            </div>
                                            <span className="font-mono text-xs font-black text-muted-foreground/80 tabular-nums">{asset.score}%</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            {asset.status === 'Certified' ? (
                                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                            ) : asset.status === 'Degraded' ? (
                                                <AlertCircle className="h-4 w-4 text-amber-500" />
                                            ) : (
                                                <ShieldCheck className="h-4 w-4 text-blue-500" />
                                            )}
                                            <span className={cn(
                                                "text-[11px] font-bold uppercase tracking-tight",
                                                asset.status === 'Certified' ? "text-emerald-500" : asset.status === 'Degraded' ? "text-amber-500" : "text-blue-500"
                                            )}>
                                                {asset.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right font-mono text-xs text-muted-foreground/60">
                                        {asset.lastValidated}
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </div>
    )
}
