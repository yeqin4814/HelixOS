"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { IntentCanvas } from "./components/intent-canvas"
import { PreviewPlayground } from "./components/preview-playground"
import { NegotiationSidebar } from "./components/negotiation-sidebar"
import { GovernanceGuardian } from "./components/governance-guardian"
import { Sparkles, ArrowRight, ShieldCheck, Zap, Activity, Info, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function AgenticMarketplacePage() {
    const [hasDeclaredIntent, setHasDeclaredIntent] = useState(false)
    const [declaredIntent, setDeclaredIntent] = useState("")
    const [selectedAsset, setSelectedAsset] = useState<string | null>(null)
    const [isPreviewOpen, setIsPreviewOpen] = useState(false)
    const [isNegotiationOpen, setIsNegotiationOpen] = useState(false)

    const handleIntentDeclared = (intent: string) => {
        setDeclaredIntent(intent)
        setHasDeclaredIntent(true)
    }

    const openPreview = (asset: string) => {
        setSelectedAsset(asset)
        setIsPreviewOpen(true)
    }

    const openNegotiation = (asset: string) => {
        setSelectedAsset(asset)
        setIsNegotiationOpen(true)
    }

    return (
        <div className="flex flex-col min-h-screen bg-background p-6 gap-6">
            {/* Top Governance Guardian Overlay */}
            <AnimatePresence>
                {hasDeclaredIntent && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full"
                    >
                        <GovernanceGuardian />
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {!hasDeclaredIntent ? (
                    <motion.div
                        key="intent"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex-1 flex items-center justify-center p-12"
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
                        <div className="flex items-center justify-between border-b border-border pb-6">
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <h1 className="text-2xl font-black text-foreground tracking-tight uppercase italic font-heading">Brokerage Floor</h1>
                                    <div className="px-2 py-0.5 rounded bg-primary/20 border border-primary/30 text-[10px] font-bold text-primary uppercase tracking-widest">Active Ops</div>
                                </div>
                                <p className="text-muted-foreground text-sm font-medium">
                                    Synthesized Intent: <span className="text-foreground italic">"{declaredIntent}"</span>
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => setHasDeclaredIntent(false)}
                                className="bg-background/50 border-border hover:bg-muted text-[10px] font-bold uppercase tracking-widest text-foreground h-9"
                            >
                                Refine Intent
                            </Button>
                        </div>

                        {/* Brokerage Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {["Oncology EHR Gold v3", "Claims Analysis - Global", "Clinical Trial Recruitment Master"].map((asset, i) => (
                                <motion.div
                                    key={asset}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group relative flex flex-col rounded-3xl bg-background/50 glass border border-border p-6 hover:border-primary/50 transition-all overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4">
                                        <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 border border-emerald-500/30 font-black text-xs">
                                            {90 + (i * 2)}%
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:scale-110 transition-transform">
                                                <Zap className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-foreground leading-tight font-heading">{asset}</h3>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Certified Data Product</p>
                                            </div>
                                        </div>

                                        <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                                            The Shopper agent matched this based on your interest in <span className="text-foreground font-bold">patient segmentation</span> and <span className="text-foreground font-bold">market entry</span>.
                                        </p>

                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                            <div className="px-3 py-2 rounded-xl bg-muted/30 border border-border flex flex-col gap-1 text-center">
                                                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Quality</span>
                                                <span className="text-xs font-bold text-emerald-600">98.2% Trust</span>
                                            </div>
                                            <div className="px-3 py-2 rounded-xl bg-muted/30 border border-border flex flex-col gap-1 text-center">
                                                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Policy</span>
                                                <span className="text-xs font-bold text-amber-600 italic">Conditional</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-border">
                                            <Button
                                                onClick={() => openPreview(asset)}
                                                className="w-full bg-primary text-white font-bold h-11 rounded-2xl shadow-lg shadow-primary/20"
                                            >
                                                Ask In-Situ Analyst
                                                <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                            <Button
                                                onClick={() => openNegotiation(asset)}
                                                variant="outline"
                                                className="w-full bg-background border-border hover:bg-muted text-foreground font-bold h-11 rounded-2xl"
                                            >
                                                <Lock className="mr-2 h-4 w-4 text-amber-500" />
                                                Negotiate Access
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Agent Monitoring Bar */}
                        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl bg-background/80 glass border border-border shadow-2xl flex items-center gap-8 z-[60]">
                            <AgentStatus name="Shopper" status="Idle" icon={Sparkles} />
                            <div className="h-6 w-[1px] bg-border" />
                            <AgentStatus name="Analyst" status={isPreviewOpen ? "Active" : "Wait"} icon={Activity} active={isPreviewOpen} />
                            <div className="h-6 w-[1px] bg-border" />
                            <AgentStatus name="Broker" status={isNegotiationOpen ? "Negot." : "Standby"} icon={Zap} active={isNegotiationOpen} />
                            <div className="h-6 w-[1px] bg-border" />
                            <AgentStatus name="Guardian" status="Shielding" icon={ShieldCheck} active />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Analyst Preview Modal Overlay */}
            <AnimatePresence>
                {isPreviewOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
                        <div className="w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl relative animate-in zoom-in-95 duration-300">
                            <PreviewPlayground
                                assetName={selectedAsset || ""}
                                onBack={() => setIsPreviewOpen(false)}
                                className="bg-background rounded-[32px] border-border border-2 flex-grow"
                            />
                        </div>
                    </div>
                )}
            </AnimatePresence>

            {/* Broker Negotiation Drawer Overlay */}
            <AnimatePresence>
                {isNegotiationOpen && (
                    <div className="fixed inset-0 z-[100] flex justify-end bg-background/40 backdrop-blur-[2px]">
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
        </div>
    )
}

function AgentStatus({ name, status, icon: Icon, active = false }: { name: string, status: string, icon: any, active?: boolean }) {
    return (
        <div className="flex items-center gap-3">
            <div className={cn(
                "h-8 w-8 rounded-lg flex items-center justify-center transition-all",
                active ? "bg-primary text-white shadow-glow" : "bg-muted text-muted-foreground"
            )}>
                <Icon className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-tight">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{name}</span>
                <span className={cn("text-[10px] font-black uppercase", active ? "text-primary" : "text-foreground/40")}>{status}</span>
            </div>
        </div>
    )
}
