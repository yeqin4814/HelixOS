import React from "react"
import { cn } from "@/lib/utils"
import { 
    Activity, 
    Layers, 
    Plus,
    Target
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface ShellProps {
    children: React.ReactNode
    isScoutMode: boolean
    setIsScoutMode: (mode: boolean) => void
    setShowCreateDialog: (show: boolean) => void
    hideHeader?: boolean
    className?: string
}

export function NotebookShell({ 
    children, 
    isScoutMode, 
    setIsScoutMode, 
    setShowCreateDialog,
    hideHeader = false,
    className 
}: ShellProps) {
    return (
        <div className={cn("flex flex-col h-full w-full bg-slate-950 text-slate-50 relative overflow-hidden", className)}>
            {/* Ultra-Sharp Status Bar */}
            {!hideHeader && (
                <header className="h-16 border-b border-white/5 bg-slate-950/80 backdrop-blur-3xl px-8 flex items-center justify-between z-50">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                                <Activity className="h-4 w-4" />
                            </div>
                            <div>
                                <h1 className="text-sm font-black uppercase tracking-tight italic leading-none">Research Center</h1>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Autonomous Knowledge Synthesis</p>
                            </div>
                        </div>

                        <div className="h-4 w-[1px] bg-white/10 hidden sm:block" />

                        <div className="hidden sm:flex items-center gap-4">
                            <Badge variant="outline" className="rounded-full bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black uppercase tracking-widest px-3 py-1 animate-pulse-subtle">
                                Agents Active
                            </Badge>
                            <Badge variant="outline" className="rounded-full bg-indigo-500/10 text-indigo-400 border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">
                                Protocol v4.2 Trace
                            </Badge>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center bg-slate-900 border border-white/5 rounded-xl p-1 p-x-2">
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setIsScoutMode(true)}
                                className={cn(
                                    "h-8 rounded-lg text-[10px] font-black uppercase tracking-widest px-4 transition-all",
                                    isScoutMode ? "bg-primary text-primary-foreground shadow-lg" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                <Target className="h-3.5 w-3.5 mr-2" />
                                Scout Mode
                            </Button>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setIsScoutMode(false)}
                                className={cn(
                                    "h-8 rounded-lg text-[10px] font-black uppercase tracking-widest px-4 transition-all",
                                    !isScoutMode ? "bg-slate-800 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                <Layers className="h-3.5 w-3.5 mr-2" />
                                Library
                            </Button>
                        </div>

                        <Button 
                            size="sm" 
                            onClick={() => setShowCreateDialog(true)}
                            className="h-10 px-5 rounded-xl bg-primary text-white hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 font-black uppercase tracking-widest text-[10px]"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Evidence
                        </Button>
                    </div>
                </header>
            )}

            <main className="flex-1 min-h-0 relative z-10">
                {children}
            </main>
            
            {/* Global Grid Glow - Bottom Right */}
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
        </div>
    )
}
