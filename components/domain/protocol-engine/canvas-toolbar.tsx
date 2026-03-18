"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Save, Sparkles, Rocket } from "lucide-react"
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
        <header className="h-16 border-b border-border bg-white dark:bg-slate-900 px-6 flex items-center justify-between shadow-sm sticky top-0 z-10">
            <div className="flex items-center gap-6 flex-1">
                <Input 
                    value={title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    className="max-w-md border-none font-black text-lg focus-visible:ring-0 bg-transparent px-0"
                    placeholder="Enter Protocol Title…"
                    name="protocol-title"
                    autoComplete="off"
                />
                
                {/* Tab Switcher */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl border border-border/50 shadow-inner overflow-hidden">
                    <button 
                        onClick={() => onTabChange('canvas')}
                        className={cn(
                            "px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest rounded-lg transition-all active:scale-95",
                            activeTab === 'canvas' ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        )}
                    >
                        Authoring
                    </button>
                    <button 
                        onClick={() => onTabChange('history')}
                        className={cn(
                            "px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest rounded-lg transition-all active:scale-95",
                            activeTab === 'history' ? "bg-white dark:bg-slate-700 text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        )}
                    >
                        Version History
                    </button>
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold px-4" onClick={onSave}>
                    <Save className="h-4 w-4" />
                    Snapshot
                </Button>
                <Button 
                    size="sm" 
                    className={cn(
                        "rounded-lg gap-2 shadow-lg transition-all",
                        isReviewing ? "bg-amber-500 hover:bg-amber-600 shadow-amber-600/20" : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20"
                    )}
                    onClick={onAgentReview}
                >
                    <Sparkles className="h-4 w-4" />
                    {isReviewing ? "Reviewing…" : "Agentic Review"}
                </Button>
                {onLaunch && (
                    <Button 
                        size="sm" 
                        onClick={onLaunch}
                        className="rounded-lg gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 flex animate-in fade-in slide-in-from-right-2 duration-1000"
                    >
                        <Rocket className="h-4 w-4" />
                        Launch Study
                    </Button>
                )}
            </div>
        </header>
    )
}
