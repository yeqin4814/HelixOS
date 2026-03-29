import React from "react"
import { cn } from "@/lib/utils"
import { 
    Search, 
    Filter, 
    Library, 
    Zap, 
    Clock, 
    Sparkles, 
    Target,
    Activity,
    BookMarked,
    Hash
} from "lucide-react"
import { Note, NotebookTab } from "../types"
import { motion, AnimatePresence } from "framer-motion"

interface SidebarProps {
    notes: Note[]
    selectedPillar: string
    setSelectedPillar: (pillar: string) => void
    activeTab: NotebookTab
    setActiveTab: (tab: NotebookTab) => void
    isScouting: boolean
    refresh: () => void
}

const PILLARS = ["All", "Baseline", "Endpoints", "Analytics", "Rationale"] as const;

export function NotebookSidebar({ 
    notes, 
    selectedPillar, 
    setSelectedPillar, 
    activeTab, 
    setActiveTab,
    isScouting,
    refresh
}: SidebarProps) {
    const counts = {
        all: notes.length,
        mapped: notes.filter(n => n.metadata?.is_mapped).length,
        missions: notes.filter(n => n.source === "agent").length
    }

    return (
        <aside className="w-[340px] border-r border-white/5 bg-slate-900/40 backdrop-blur-3xl flex flex-col overflow-hidden">
            {/* Efficiency Monitor - High Contrast */}
            <div className="p-8 border-b border-white/5 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 italic">Efficiency</h4>
                        <p className="text-xl font-black text-slate-50 italic mt-1 leading-none tracking-tight">84.2%</p>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <Activity className={cn("h-4 w-4", isScouting && "animate-pulse")} />
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Synthesis Power</span>
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest italic animate-pulse">Running Scan...</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden p-[1px] border border-white/5">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: "84.2%" }}
                            className="h-full rounded-full bg-gradient-to-r from-primary to-indigo-400"
                        />
                    </div>
                </div>
            </div>

            <nav className="flex-1 overflow-auto p-8 space-y-10 custom-scrollbar">
                {/* Navigation - High Contrast Tabs */}
                <div className="space-y-4">
                    <h4 className="text-[9px] font-black uppercase text-slate-500 tracking-[0.3em] italic">Knowledge Hub</h4>
                    <div className="grid gap-1.5">
                        <NavButton 
                            active={activeTab === "library"} 
                            onClick={() => setActiveTab("library")}
                            icon={BookMarked}
                            label="Evidence Library"
                            count={counts.all}
                        />
                        <NavButton 
                            active={activeTab === "mapping"} 
                            onClick={() => setActiveTab("mapping")}
                            icon={Hash}
                            label="PICO Mappings"
                            count={counts.mapped}
                        />
                        <NavButton 
                            active={activeTab === "missions"} 
                            onClick={() => setActiveTab("missions")}
                            icon={Activity}
                            label="Scout Trace"
                            count={counts.missions}
                            alert={isScouting}
                        />
                    </div>
                </div>

                {/* Research Pillars - High Contrast Selection */}
                <div className="space-y-6">
                    <h4 className="text-[9px] font-black uppercase text-slate-500 tracking-[0.3em] italic">Study Integrity</h4>
                    <div className="grid gap-2">
                        {PILLARS.map(p => (
                            <button
                                key={p}
                                onClick={() => setSelectedPillar(p)}
                                className={cn(
                                    "px-4 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all text-left flex items-center justify-between group",
                                    selectedPillar === p 
                                        ? "bg-primary/10 border-primary/30 text-primary" 
                                        : "bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-800/50 hover:border-white/10"
                                )}
                            >
                                <span className="italic">{p}</span>
                                {selectedPillar === p && <motion.div layoutId="pillar-dot" className="h-1 w-1 rounded-full bg-primary" />}
                            </button>
                        ))}
                    </div>
                </div>
            </nav>
        </aside>
    )
}

function NavButton({ active, onClick, icon: Icon, label, count, alert }: any) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center gap-4 w-full px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all text-left group border relative overflow-hidden",
                active 
                    ? "bg-slate-800/80 border-white/10 text-slate-50 shadow-md" 
                    : "bg-transparent border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/30"
            )}
        >
            <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-slate-600 group-hover:text-slate-400", alert && "animate-pulse text-primary")} />
            <span className="italic">{label}</span>
            {count > 0 && (
                <span className={cn(
                    "ml-auto text-[10px] font-mono opacity-40 italic",
                    active && "opacity-80 text-primary"
                )}>
                    {count.toString().padStart(2, "0")}
                </span>
            )}
            {active && <motion.div layoutId="nav-bg" className="absolute inset-0 bg-primary/5 -z-10" />}
        </button>
    )
}
