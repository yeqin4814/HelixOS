"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Save, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface CanvasToolbarProps {
    title: string;
    onTitleChange: (title: string) => void;
    onSave: () => void;
    onAgentReview: () => void;
    isReviewing: boolean;
}

export function CanvasToolbar({ 
    title, 
    onTitleChange, 
    onSave, 
    onAgentReview, 
    isReviewing 
}: CanvasToolbarProps) {
    return (
        <header className="h-16 border-b border-border bg-white dark:bg-slate-900 px-6 flex items-center justify-between shadow-sm sticky top-0 z-10">
            <div className="flex items-center gap-4 flex-1">
                <Input 
                    value={title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    className="max-w-md border-none font-bold text-lg focus-visible:ring-0 bg-transparent px-0"
                    placeholder="Enter Protocol Title…"
                    name="protocol-title"
                    autoComplete="off"
                />
                <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/30 px-3 py-1.5 rounded-xl border border-indigo-500/20">
                    <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">
                        Drafting Session…
                    </span>
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="rounded-lg gap-2" onClick={onSave}>
                    <Save className="h-4 w-4" />
                    Save Draft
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
            </div>
        </header>
    )
}
