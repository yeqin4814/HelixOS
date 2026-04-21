"use client"

import { Input } from "@/components/atomic/input"
import { Button } from "@/components/atomic/button"
import { Save, Sparkles, Rocket, History, LayoutGrid, Terminal } from "lucide-react"
import { cn } from "@/lib/utils"

interface CanvasToolbarProps {
    title: string;
    onTitleChange: (title: string) => void;
    onSave: () => void;
    onAgentReview: () => void;
    onLaunch?: () => void;
    isReviewing: boolean;
    activeTab: 'canvas' | 'history';
    onTabChange: (tab: 'canvas' | 'history') => void;
}

export function CanvasToolbar({ 
    title, 
    onTitleChange, 
    onSave, 
    onAgentReview, 
    onLaunch,
    isReviewing,
    activeTab,
    onTabChange
}: CanvasToolbarProps) {
    return (
        <header className="h-20 border-b border-white/5 bg-[#0D0E15]/80 backdrop-blur-xl px-8 flex items-center justify-between shadow-2xl sticky top-0 z-10 transition-all duration-500">
            <div className="flex items-center gap-10 flex-1">
                <div className="flex items-center gap-4 group cursor-pointer">
                    <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-premium group-hover:scale-110 transition-transform">
                        <Terminal className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">Protocol Node</span>
                        <Input 
                            value={title}
                            onChange={(e) => onTitleChange(e.target.value)}
                            className="max-w-md border-none font-black text-lg focus-visible:ring-0 bg-transparent px-0 h-auto py-0 text-white placeholder:text-slate-800 uppercase tracking-tight"
                            placeholder="Identify Protocol Master..."
                            name="protocol-title"
                            autoComplete="off"
                        />
                    </div>
                </div>
                
                {/* Tab Switcher */}
                <div className="flex items-center bg-white/[0.03] p-1.5 rounded-2xl border border-white/5 shadow-inner overflow-hidden">
                    <button 
                        onClick={() => onTabChange('canvas')}
                        className={cn(
                            "px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all flex items-center gap-2.5 active:scale-95",
                            activeTab === 'canvas' ? "bg-primary text-white shadow-premium" : "text-muted-foreground hover:text-white"
                        )}
                    >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        Authoring
                    </button>
                    <button 
                        onClick={() => onTabChange('history')}
                        className={cn(
                            "px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all flex items-center gap-2.5 active:scale-95",
                            activeTab === 'history' ? "bg-white/[0.05] text-primary shadow-inner" : "text-muted-foreground hover:text-white"
                        )}
                    >
                        <History className="h-3.5 w-3.5" />
                        Audit Log
                    </button>
                </div>
            </div>
            
            <div className="flex items-center gap-3">
                <Button 
                    variant="outline" 
                    size="lg" 
                    className="rounded-2xl gap-3 font-black uppercase tracking-[0.2em] text-[10px] px-6 h-12 bg-white/[0.02] border-white/10 text-muted-foreground hover:bg-white/5 active:scale-[0.98] transition-all" 
                    onClick={onSave}
                >
                    <Save className="h-4 w-4" />
                    Snapshot
                </Button>
                <Button 
                    size="lg" 
                    className={cn(
                        "rounded-2xl gap-3 shadow-premium transition-all h-12 px-8 font-black uppercase tracking-[0.2em] text-[10px] active:scale-[0.98]",
                        isReviewing ? "bg-amber-600/20 text-warning border border-warning/30" : "bg-primary hover:bg-primary/90 text-white"
                    )}
                    onClick={onAgentReview}
                >
                    <Sparkles className="h-4 w-4" />
                    {isReviewing ? "Inspecting…" : "Agentic Review"}
                </Button>
                {onLaunch && (
                    <Button 
                        size="lg" 
                        onClick={handleLaunchInternal}
                        className="rounded-2xl gap-3 bg-emerald-600 hover:bg-emerald-700 text-white shadow-premium shadow-emerald-500/20 h-12 px-8 font-black uppercase tracking-[0.2em] text-[10px] flex animate-in fade-in slide-in-from-right-2 duration-1000 active:scale-[0.98] transition-all"
                    >
                        <Rocket className="h-4 w-4" />
                        Launch Consensus
                    </Button>
                )}
            </div>
        </header>
    )

    function handleLaunchInternal() {
        if (onLaunch) onLaunch()
    }
}
