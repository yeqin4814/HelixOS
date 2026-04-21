"use client"

import React, { useState, useEffect } from "react"
import { searchAgentService, DiscoveryGap } from "@/lib/services/search-agent"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Search, ShieldAlert, Tag, CheckCircle2, Database, ArrowRight } from "lucide-react"
import { useToast } from "@/components/atomic/toast"
import { motion, AnimatePresence } from "framer-motion"

export function DiscoveryGapList() {
    const [gaps, setGaps] = useState<DiscoveryGap[]>([])
    const [isScanning, setIsScanning] = useState(false)
    const { showToast } = useToast()

    const scanForGaps = async () => {
        setIsScanning(true)
        // Simulate scanning delay
        setTimeout(async () => {
            const result = await searchAgentService.identifyGovernanceGaps({}, {})
            setGaps(result)
            setIsScanning(false)
            showToast({
                title: "Scan Complete",
                description: `Found ${result.length} ungoverned assets in external clusters.`,
                type: "success"
            })
        }, 1500)
    }

    const autoTagAsset = async (gapId: string, assetName: string, tags: string[]) => {
        const result = await searchAgentService.proactiveTagging(gapId, tags)
        if (result.success) {
            showToast({
                title: "Asset Governed",
                description: `Successfully tagged ${assetName} in Collibra.`,
                type: "success"
            })
            setGaps(prev => prev.filter(g => g.id !== gapId))
        }
    }

    return (
        <div className="h-full flex flex-col p-8 tabular-nums">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-heading font-black tracking-tight mb-2">Proactive Discovery Gap</h2>
                    <p className="text-sm text-muted-foreground">
                        Agentic reconciliation between data source catalogs (Snowflake) and governance systems (Collibra).
                    </p>
                </div>
                <Button
                    onClick={scanForGaps}
                    disabled={isScanning}
                    className="gap-2 px-6 h-11 rounded-xl bg-primary shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                >
                    <Search className={isScanning ? "animate-spin h-4 w-4" : "h-4 w-4"} />
                    {isScanning ? "Scanning Warehouses…" : "Initiate Proactive Scan"}
                </Button>
            </div>

            {gaps.length === 0 && !isScanning ? (
                <div className="flex-1 border border-dashed border-border rounded-3xl flex flex-col items-center justify-center p-12 text-center bg-muted/5">
                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-6">
                        <Database className="h-8 w-8 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">No Active Gaps Detected</h3>
                    <p className="text-sm text-muted-foreground max-w-sm mb-6">
                        The search agent has not identified any ungoverned assets. Run a deep scan to re-verify source-catalog alignment.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {gaps.map((gap, idx) => (
                            <motion.div
                                key={gap.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-xl hover:shadow-primary/5"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-muted text-foreground">
                                            <Database className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-black font-mono text-foreground break-all">{gap.name}</div>
                                            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{gap.source}</div>
                                        </div>
                                    </div>
                                    <Badge
                                        variant={gap.riskScore > 80 ? "destructive" : "secondary"}
                                        className="text-[9px] font-black italic rounded-lg"
                                    >
                                        RISK {gap.riskScore}
                                    </Badge>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <ShieldAlert className="h-3 w-3 text-destructive" />
                                        <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{gap.status}</span>
                                    </div>

                                    <div className="flex flex-wrap gap-1.5 min-h-[50px]">
                                        {gap.suggestedTags.map(tag => (
                                            <Badge key={tag} className="bg-primary/5 text-primary border-primary/10 text-[9px] hover:bg-primary/20 cursor-default">
                                                <Tag className="h-2 w-2 mr-1" />
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>

                                    <Button
                                        variant="outline"
                                        onClick={() => autoTagAsset(gap.id, gap.name, gap.suggestedTags)}
                                        className="w-full text-[10px] font-bold uppercase tracking-widest h-10 border-primary/20 hover:bg-primary/5 group/btn"
                                    >
                                        Auto-Tag & Sync
                                        <ArrowRight className="h-3 w-3 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    )
}
