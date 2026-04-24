"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Sparkles, 
    BrainCircuit, 
    MessageSquare, 
    ChevronRight, 
    Activity, 
    Zap,
    ShieldCheck,
    Search,
    Minimize2,
    Maximize2,
    Settings,
    ChevronDown,
    X,
    ArrowUpRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { LiteratureOracle } from "./literature-oracle"
import { MarketplaceConcierge } from "./marketplace-concierge"

interface HelixCoPilotProps {
    phase: string;
    pico: any;
    visible: boolean;
    onToggleVisibility: () => void;
    onOpenIntelligence?: () => void;
    className?: string;
}

export function HelixCoPilot({ 
    phase, 
    pico, 
    visible, 
    onToggleVisibility,
    onOpenIntelligence,
    className 
}: HelixCoPilotProps) {
    const [isMinimized, setIsMinimized] = React.useState(false)

    // Mode Mapping
    const getModeInfo = (currentPhase: string) => {
        switch (currentPhase) {
            case "Phase 01":
                return {
                    name: "Literature Intelligence",
                    tagline: "Protocol Design Support",
                    icon: <BrainCircuit className="h-4 w-4 text-indigo-400" />,
                    color: "indigo",
                    component: <LiteratureOracle pico={pico} className="border-none bg-transparent shadow-none" />
                }
            case "Phase 02":
                return {
                    name: "Data Concierge",
                    tagline: "Marketplace Discovery",
                    icon: <Search className="h-4 w-4 text-emerald-400" />,
                    color: "emerald",
                    component: <MarketplaceConcierge pico={pico} className="border-none bg-transparent shadow-none" />
                }
            case "Phase 03":
                return {
                    name: "Model Architect",
                    tagline: "Inference Optimization",
                    icon: <Activity className="h-4 w-4 text-amber-400" />,
                    color: "amber",
                    component: <ModelArchitectContent pico={pico} />
                }
            default:
                return {
                    name: "Helix Agent",
                    tagline: "Ready to Assist",
                    icon: <Sparkles className="h-4 w-4 text-slate-400" />,
                    color: "slate",
                    component: (
                        <div className="p-8 text-center text-xs text-slate-500 italic">
                            Assistant node online. Select a phase to begin.
                        </div>
                    )
                }
        }
    }

    const activeMode = getModeInfo(phase)

    if (!visible) return null;

    return (
        <div className={cn(
            "flex flex-col rounded-[2.5rem] border border-border bg-background/80 dark:bg-card/60 backdrop-blur-3xl shadow-2xl transition-all duration-500 overflow-hidden",
            isMinimized ? "h-[80px]" : "h-full min-h-[600px]",
            className
        )}>
            {/* Unified Header */}
            <div className={cn(
                "p-5 border-b border-border bg-gradient-to-r flex items-center justify-between",
                activeMode.color === "indigo" ? "from-primary/10 to-transparent" : 
                activeMode.color === "emerald" ? "from-emerald-500/10 to-transparent" : 
                activeMode.color === "amber" ? "from-amber-500/10 to-transparent" : "from-slate-500/5 to-transparent"
            )}>
                <div className="flex items-center gap-4">
                    <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center border shadow-xl transition-all duration-500",
                        activeMode.color === "indigo" ? "bg-primary/20 border-primary/30" : 
                        activeMode.color === "emerald" ? "bg-emerald-500/20 border-emerald-500/30" : 
                        activeMode.color === "amber" ? "bg-amber-500/20 border-amber-500/30" : "bg-muted border-border"
                    )}>
                        {activeMode.icon}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-xs font-black text-foreground uppercase tracking-widest leading-none">{activeMode.name}</h3>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted border border-border">
                                <div className={cn("w-1 h-1 rounded-full animate-pulse", 
                                    activeMode.color === "indigo" ? "bg-primary" : 
                                    activeMode.color === "emerald" ? "bg-emerald-500" : 
                                    activeMode.color === "amber" ? "bg-amber-500" : "bg-muted-foreground/40"
                                )} />
                                <span className="text-[7px] font-black text-muted-foreground uppercase tracking-widest">Active</span>
                            </div>
                        </div>
                        <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-1.5">{activeMode.tagline}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="h-8 w-8 text-muted-foreground/60 hover:text-foreground hover:bg-muted rounded-xl transition-all"
                    >
                        {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
                    </Button>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={onToggleVisibility}
                        className="h-8 w-8 text-muted-foreground/60 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Dynamic Content */}
            <AnimatePresence mode="wait">
                {!isMinimized && (
                    <motion.div 
                        key={phase}
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: 10 }}
                        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                        className="flex-1 overflow-hidden"
                    >
                        {activeMode.component}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Global Agent Pulse Footer */}
            {!isMinimized && (
                <div className="p-4 bg-muted/20 border-t border-border">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-3">
                            <Zap className="h-3 w-3 text-primary animate-pulse" />
                            <span className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">
                                Agentic Context Synced
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                             <Button 
                                onClick={onOpenIntelligence}
                                variant="ghost" 
                                className="h-8 px-3 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 text-[8px] font-black uppercase tracking-widest gap-2"
                             >
                                <BrainCircuit className="h-3 w-3" />
                                Consult Second Brain
                             </Button>
                             <span className="text-[8px] font-black text-primary/40 tracking-widest">98.4%</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function ModelArchitectContent({ pico }: { pico: any }) {
    return (
        <div className="flex flex-col h-full overflow-y-auto">
            <div className="p-6 space-y-6">
                <div className="p-4 rounded-xl bg-warning/5 border border-warning/10 space-y-3 shadow-inner">
                    <div className="flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5 text-warning animate-pulse" />
                        <h4 className="text-[10px] font-bold text-warning uppercase tracking-widest">Logic Suggestions</h4>
                    </div>
                    <ul className="space-y-2">
                        {[
                            "Propensity Score Matching (PSM) for baseline confounding",
                            "IPTW weighting for treatment effect estimation",
                            "Competing risks model for cardiovascular outcomes",
                            "Cox Proportional Hazards for time-to-event analysis"
                        ].map((suggestion, i) => (
                            <li key={i} className="flex gap-2 text-xs text-foreground/80 leading-relaxed group">
                                <ChevronRight className="h-3 w-3 mt-1 text-warning/50 group-hover:text-warning transition-colors shrink-0" />
                                <span>{suggestion}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1 italic">PICO Verification</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-muted/30 border border-border group hover:border-warning/30 transition-all shadow-sm">
                            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">Population</span>
                            <p className="text-xs text-foreground font-medium truncate mt-0.5">{pico?.population || "Undefined"}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30 border border-border group hover:border-warning/30 transition-all shadow-sm">
                            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-tight">Outcome</span>
                            <p className="text-xs text-foreground font-medium truncate mt-0.5">{pico?.outcome || "Undefined"}</p>
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <Button className="w-full bg-warning hover:bg-warning/90 text-white dark:text-slate-950 font-black text-[10px] uppercase tracking-widest h-10 rounded-xl gap-2 shadow-lg dark:shadow-[0_0_20px_rgba(245,158,11,0.2)] transition-all active:scale-95 border-none">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        Generate Execution Script
                    </Button>
                </div>
            </div>
        </div>
    )
}
