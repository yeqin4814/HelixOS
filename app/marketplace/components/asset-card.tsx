"use client"

import { motion } from "framer-motion"
import { Target, Search, Sparkles, ExternalLink, Key, ShieldCheck, Activity, BarChart3, Database, Box, LayoutGrid } from "lucide-react"
import { cn } from "@/lib/utils"

interface AssetCardProps {
    asset: {
        id: string
        name: string
        type: string
        description: string
        fit: number
        region: string
        hasAccess?: boolean
        pharmaQuality?: {
            volume: number
            reliability: number
            usability: number
            compliance: number
        }
    }
    index: number
    agentState: string
    selectedAsset: string | null
    onAnalystHandoff: (name: string) => void
    onBrokerHandoff: (name: string) => void
}

const QualityDimension = ({ label, score }: { label: string; score: number }) => (
    <div className="flex flex-col gap-1 flex-1">
        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-muted-foreground/60">
            <span>{label}</span>
            <span className="text-foreground">{score}%</span>
        </div>
        <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                className={cn(
                    "h-full rounded-full",
                    score > 90 ? "bg-emerald-500" : score > 75 ? "bg-amber-500" : "bg-red-500"
                )}
            />
        </div>
    </div>
)

const PharmaScorecard = ({ quality }: { quality: AssetCardProps['asset']['pharmaQuality'] }) => {
    if (!quality) return null
    return (
        <div className="mt-4 p-3 rounded-lg bg-muted/20 border border-border/50 flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="h-3 w-3 text-primary" />
                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-primary">Pharma Quality Excellence (GxP)</span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                <QualityDimension label="Volume" score={quality.volume} />
                <QualityDimension label="Reliability" score={quality.reliability} />
                <QualityDimension label="Usability" score={quality.usability} />
                <QualityDimension label="Compliance" score={quality.compliance} />
            </div>
        </div>
    )
}

export function AssetCard({ asset, index, agentState, selectedAsset, onAnalystHandoff, onBrokerHandoff }: AssetCardProps) {
    return (
        <motion.div
            key={asset.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative flex flex-col rounded-xl p-6 border border-border hover:border-primary/30 bg-muted/5 hover:bg-background transition-[border-color,background-color,box-shadow,transform] duration-300 shadow-sm hover:shadow-xl overflow-hidden"
        >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/0 via-primary/60 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                <Target className="h-24 w-24" />
            </div>

            <div className="flex items-start justify-between mb-6 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:bg-primary group-hover:text-white transition-[background-color,color] duration-500 shadow-sm">
                        <Search className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-foreground tracking-tight leading-tight">{asset.name}</h4>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.18em] mt-1">{asset.type} • {asset.region}</p>
                    </div>
                </div>
                <div className="min-w-[4rem] h-10 rounded-full bg-emerald-500/10 flex items-center justify-center px-3 text-emerald-700 border border-emerald-500/20 font-black text-xs tabular-nums shadow-sm">
                    FIT {asset.fit}%
                </div>
            </div>

            <p className="text-[13px] text-muted-foreground/80 leading-relaxed mb-6 font-medium line-clamp-2 relative z-10">
                {asset.description}
            </p>

            <PharmaScorecard quality={asset.pharmaQuality} />

            <div className="flex items-center gap-2 pt-4 border-t border-border mt-auto relative z-10 w-full">
                <button
                    type="button"
                    onClick={() => onAnalystHandoff(asset.name)}
                    disabled={agentState !== "IDLE"}
                    className={cn(
                        "flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 h-11 px-3 text-xs gap-1.5 bg-primary text-white shadow-sm hover:scale-[1.03] active:scale-95 pointer-events-auto",
                        agentState !== "IDLE" && "cursor-wait"
                    )}
                >
                    {agentState === "VALIDATING_ANALYST" && selectedAsset === asset.name ? (
                        <>
                            <Activity className="h-3 w-3 animate-spin" />
                            Validating…
                        </>
                    ) : agentState !== "IDLE" ? (
                        <>
                            <Activity className="h-3 w-3 opacity-50" />
                            Processing…
                        </>
                    ) : (
                        <>
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Ask Agent
                        </>
                    )}
                </button>
                <button
                    type="button"
                    onClick={() => onBrokerHandoff(asset.name)}
                    disabled={agentState !== "IDLE"}
                    className={cn(
                        "flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 h-11 px-3 text-xs gap-1.5 transition-all duration-300 pointer-events-auto",
                        agentState !== "IDLE" && "cursor-wait",
                        asset.hasAccess
                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                            : "bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20"
                    )}
                >
                    {agentState === "VALIDATING_BROKER" && selectedAsset === asset.name ? (
                        <>
                            <ShieldCheck className="h-3 w-3 animate-spin" />
                            Scanning…
                        </>
                    ) : agentState !== "IDLE" ? (
                        <div className="flex items-center gap-1.5 opacity-50">
                            {asset.hasAccess ? <ExternalLink className="h-3 w-3" /> : <Key className="h-3 w-3" />}
                            Standby…
                        </div>
                    ) : (
                        asset.hasAccess ? (
                            <>
                                <ExternalLink className="h-3.5 w-3.5" />
                                Open Asset
                            </>
                        ) : (
                            <>
                                <Key className="h-3.5 w-3.5" />
                                Request Access
                            </>
                        )
                    )}
                </button>
            </div>
        </motion.div>
    )
}
