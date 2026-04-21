"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { IntentCanvas } from "./components/intent-canvas"
import { PreviewPlayground } from "./components/preview-playground"
import { NegotiationSidebar } from "./components/negotiation-sidebar"
import { GovernanceGuardian } from "./components/governance-guardian"
import { ManagementDashboard } from "@/components/features/marketplace/management-dashboard"
import { DataProductBuilder } from "@/components/features/marketplace/data-product-builder"
import { 
    Sparkles, 
    ArrowRight, 
    ShieldCheck, 
    Zap, 
    Activity, 
    Info, 
    Lock, 
    LayoutDashboard, 
    Search,
    ChevronRight,
    Library,
    Loader2
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { PageHeader } from "@/components/atomic/page-header"
import { cn } from "@/lib/utils"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

type PageMode = "discovery" | "management"

export default function AgenticMarketplacePage() {
    const [mode, setMode] = useState<PageMode>("discovery")
    const [hasDeclaredIntent, setHasDeclaredIntent] = useState(false)
    const [declaredIntent, setDeclaredIntent] = useState("")
    const [selectedAsset, setSelectedAsset] = useState<string | null>(null)
    const [isPreviewOpen, setIsPreviewOpen] = useState(false)
    const [isNegotiationOpen, setIsNegotiationOpen] = useState(false)
    const [isBuilderOpen, setIsBuilderOpen] = useState(false)
    const feedback = useFeedback()
    const [isSearching, setIsSearching] = useState(false)
    const [matchedAssets, setMatchedAssets] = useState<any[]>([])
    const [agentResponse, setAgentResponse] = useState("")

    const handleIntentDeclared = async (intent: string) => {
        setDeclaredIntent(intent)
        setHasDeclaredIntent(true)
        setIsSearching(true)
        setMatchedAssets([])
        setAgentResponse("")

        try {
            const response = await fetch('/api/agents/marketplace-agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: `I need data for: ${intent}` })
            })

            if (!response.ok) throw new Error("Agent disconnected or overloaded")

            const data = await response.json()
            setAgentResponse(data.response)

            // Extract assets from tool results if any
            const assets = data.state?.toolResults?.find((tr: any) => tr.tool === 'search_assets')?.result || []
            setMatchedAssets(assets)

            if (assets.length === 0 && !data.response.includes("search_assets")) {
                feedback.setLoading("Shopper is suggesting alternatives or asking for more details.")
            }

        } catch (error) {
            console.error("Discovery error:", error)
            feedback.setError("Shopper agent encountered a problem. Check Blackwell node.")
        } finally {
            setIsSearching(false)
        }
    }

    const openPreview = (assetTitle: string) => {
        setSelectedAsset(assetTitle)
        setIsPreviewOpen(true)
    }

    const openNegotiation = (assetTitle: string) => {
        setSelectedAsset(assetTitle)
        setIsNegotiationOpen(true)
    }

    return (
        <div className="flex flex-col min-h-screen bg-background p-6 gap-6 overflow-hidden">
            <InlineStatus feedback={feedback.feedback} />
            {/* Top Navigation Mode Bar */}
            <div className="flex items-center justify-center">
                <div className="flex items-center gap-1 p-1 bg-muted/30 border border-border/50 rounded-2xl glass">
                    <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setMode("discovery")}
                        className={cn(
                            "rounded-xl h-9 px-6 text-[10px] font-bold uppercase tracking-widest transition-all",
                            mode === "discovery" ? "bg-background shadow-sm text-primary" : "text-muted-foreground"
                        )}
                    >
                        <Search className="mr-2 h-3.5 w-3.5" />
                        Brokerage Floor
                    </Button>
                    <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setMode("management")}
                        className={cn(
                            "rounded-xl h-9 px-6 text-[10px] font-bold uppercase tracking-widest transition-all",
                            mode === "management" ? "bg-background shadow-sm text-primary" : "text-muted-foreground"
                        )}
                    >
                        <LayoutDashboard className="mr-2 h-3.5 w-3.5" />
                        Management Hub
                    </Button>
                </div>
            </div>

            {/* Top Governance Guardian Overlay */}
            <AnimatePresence>
                {hasDeclaredIntent && mode === "discovery" && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full"
                    >
                        <GovernanceGuardian />
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex-1 overflow-auto no-scrollbar">
                <AnimatePresence mode="wait">
                    {mode === "discovery" ? (
                        !hasDeclaredIntent ? (
                            <motion.div
                                key="intent"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="flex-1 flex items-center justify-center p-12 min-h-[60vh]"
                            >
                                <IntentCanvas onIntentDeclared={handleIntentDeclared} />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="fulfillment"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex flex-col gap-8 w-full"
                            >
                                {/* Brokerage Header */}
                                <PageHeader
                                    title="Brokerage"
                                    secondaryTitle="Floor"
                                    description={isSearching ? "Shopper agent is negotiating with the enterprise catalog..." : `Synthesized Intent: "${declaredIntent}"`}
                                    badge="Agentic Marketplace"
                                    badgeVariant="emerald"
                                    icon={Zap}
                                >
                                    <Button
                                        variant="outline"
                                        disabled={isSearching}
                                        onClick={() => setHasDeclaredIntent(false)}
                                        className="bg-background/50 border-border hover:bg-muted text-[10px] font-bold uppercase tracking-widest text-foreground h-9 shadow-sm"
                                    >
                                        Refine Intent
                                    </Button>
                                </PageHeader>

                                {/* Agent Commentary */}
                                {agentResponse && (
                                    <motion.div 
                                        initial={{ opacity: 0 }} 
                                        animate={{ opacity: 1 }}
                                        className="p-6 rounded-[32px] bg-primary/5 border border-primary/20 text-xs font-semibold text-foreground/80 leading-relaxed italic shadow-inner"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                                <Sparkles className="h-4 w-4" />
                                            </div>
                                            <p>&quot;{agentResponse}&quot;</p>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Brokerage Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-24">
                                    {isSearching ? (
                                        Array.from({ length: 3 }).map((_, i) => (
                                            <div key={i} className="h-[400px] rounded-[32px] bg-muted/20 animate-pulse border border-border/50 flex flex-col p-6 gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-muted/40" />
                                                <div className="h-8 w-3/4 rounded-xl bg-muted/40" />
                                                <div className="h-16 w-full rounded-xl bg-muted/40" />
                                                <div className="mt-auto h-12 w-full rounded-2xl bg-muted/40" />
                                            </div>
                                        ))
                                    ) : matchedAssets.length > 0 ? (
                                        matchedAssets.map((asset, i) => (
                                            <motion.div
                                                key={asset.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.1 }}
                                                className="group relative flex flex-col rounded-[32px] bg-background/50 glass border border-border p-6 hover:border-primary/50 transition-all overflow-hidden h-[400px]"
                                            >
                                                <div className="absolute top-0 right-0 p-6">
                                                    {asset.qualityScore > 0.95 && (
                                                        <div className="px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-600 uppercase tracking-tighter">
                                                            Certified
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex flex-col h-full gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:scale-110 transition-transform">
                                                            <Library className="h-6 w-6" />
                                                        </div>
                                                        <div className="flex-1 truncate">
                                                            <h3 className="text-xl font-bold text-foreground leading-tight font-heading truncate">{asset.title}</h3>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{asset.vendor || 'Internal Asset'}</p>
                                                        </div>
                                                    </div>

                                                    <p className="text-xs text-muted-foreground leading-relaxed font-medium line-clamp-4">
                                                        {asset.description}
                                                    </p>

                                                    <div className="grid grid-cols-2 gap-3 mt-auto">
                                                        <div className="px-4 py-3 rounded-2xl bg-muted/30 border border-border flex flex-col gap-1 text-center group-hover:bg-primary/5 transition-colors">
                                                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Type</span>
                                                            <span className="text-xs font-black text-primary">{asset.type}</span>
                                                        </div>
                                                        <div className="px-4 py-3 rounded-2xl bg-muted/30 border border-border flex flex-col gap-1 text-center group-hover:bg-amber-500/5 transition-colors">
                                                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Trust</span>
                                                            <span className={cn(
                                                                "text-xs font-black",
                                                                asset.qualityScore > 0.9 ? "text-emerald-600" : "text-amber-600"
                                                            )}>{Math.floor(asset.qualityScore * 100)}%</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 pt-4">
                                                        <Button
                                                            onClick={() => openPreview(asset.title)}
                                                            className="flex-1 bg-primary text-white font-bold h-12 rounded-[22px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all text-xs"
                                                        >
                                                            Ask In-Situ
                                                            <ArrowRight className="ml-2 h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            onClick={() => openNegotiation(asset.title)}
                                                            variant="outline"
                                                            className="h-12 w-12 rounded-[22px] bg-background border-border hover:bg-muted p-0 shrink-0"
                                                        >
                                                            <Lock className="h-4 w-4 text-warning" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))
                                    ) : (
                                        <div className="col-span-full h-64 flex flex-col items-center justify-center gap-4 text-muted-foreground p-12 border-2 border-dashed border-border rounded-[40px]">
                                            <Info className="h-12 w-12 opacity-20" />
                                            <p className="font-bold text-sm text-center max-w-xs">No assets found yet. Describe your research objective or data needs above.</p>
                                            <Button variant="ghost" onClick={() => setHasDeclaredIntent(false)} className="text-[10px] font-bold uppercase">Back to Intent Canvas</Button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )
                    ) : (
                        <motion.div
                            key="management"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex flex-col gap-8 w-full"
                        >
                            <PageHeader
                                title="Management"
                                secondaryTitle="Hub"
                                description="Orchestrating the enterprise data lifecycle with autonomous governance."
                                badge="Management Persona"
                                badgeVariant="indigo"
                                icon={LayoutDashboard}
                            >
                                <Button 
                                    variant="outline" 
                                    className="bg-background/50 border-border hover:bg-muted font-bold text-xs shadow-sm h-11 rounded-xl"
                                >
                                    <Library className="mr-2 h-4 w-4" />
                                    Asset Catalog
                                </Button>
                            </PageHeader>

                            <ManagementDashboard onLaunchBuilder={() => setIsBuilderOpen(true)} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Agent Monitoring Bar */}
            <AnimatePresence>
                {mode === "discovery" && hasDeclaredIntent && (
                    <motion.div 
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="fixed bottom-8 left-1/2 -translate-x-1/2 px-8 py-4 rounded-[32px] bg-background/80 glass border border-border shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center gap-10 z-[60]"
                    >
                        <AgentStatus name="Shopper" status={isSearching ? "Active" : "Idle"} icon={Sparkles} active={isSearching} />
                        <div className="h-6 w-[1px] bg-border/50" />
                        <AgentStatus name="Analyst" status={isPreviewOpen ? "Active" : "Wait"} icon={Activity} active={isPreviewOpen} />
                        <div className="h-6 w-[1px] bg-border/50" />
                        <AgentStatus name="Broker" status={isNegotiationOpen ? "Negot." : "Standby"} icon={Zap} active={isNegotiationOpen} />
                        <div className="h-6 w-[1px] bg-border/50" />
                        <AgentStatus name="Guardian" status="Shielding" icon={ShieldCheck} active />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Analyst Preview Modal Overlay */}
            <AnimatePresence>
                {isPreviewOpen && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 bg-black/30 backdrop-blur-md">
                        <div className="w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl relative animate-in zoom-in-95 duration-300">
                            <PreviewPlayground
                                assetName={selectedAsset || ""}
                                onBack={() => setIsPreviewOpen(false)}
                                className="bg-background rounded-[40px] border-border border-2 flex-grow"
                            />
                        </div>
                    </div>
                )}
            </AnimatePresence>

            {/* Broker Negotiation Drawer Overlay */}
            <AnimatePresence>
                {isNegotiationOpen && (
                    <div className="fixed inset-0 z-[10000] flex justify-end bg-black/30 backdrop-blur-md">
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="w-[450px] h-full shadow-2xl relative"
                        >
                            <NegotiationSidebar
                                assetName={selectedAsset || ""}
                                onBack={() => setIsNegotiationOpen(false)}
                                className="bg-background border-l border-border h-full rounded-none"
                            />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Product Builder Center Modal Overlay */}
            <AnimatePresence>
                {isBuilderOpen && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-12 bg-black/40 backdrop-blur-xl">
                        <div className="w-full max-w-5xl h-[85vh] shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                            <DataProductBuilder onBack={() => setIsBuilderOpen(false)} />
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}

function AgentStatus({ name, status, icon: Icon, active = false }: { name: string, status: string, icon: any, active?: boolean }) {
    return (
        <div className="flex items-center gap-3">
            <div className={cn(
                "h-10 w-10 rounded-2xl flex items-center justify-center transition-all duration-500",
                active ? "bg-primary text-white shadow-[0_0_20px_rgba(var(--primary-rgb),0.5)] scale-110" : "bg-muted text-muted-foreground"
            )}>
                <Icon className={cn("h-5 w-5", active && "animate-pulse")} />
            </div>
            <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{name}</span>
                <span className={cn("text-[11px] font-black uppercase", active ? "text-primary" : "text-foreground/70")}>{status}</span>
            </div>
        </div>
    )
}
