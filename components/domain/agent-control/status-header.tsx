"use client"

import { Cpu, HardDrive, Activity, Sun, Settings, ListTodo, LayoutGrid } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface StatusHeaderProps {
    activeView: 'queue' | 'fleet';
    setActiveView: (view: 'queue' | 'fleet') => void;
}

export function StatusHeader({ activeView, setActiveView }: StatusHeaderProps) {
    return (
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 text-card-foreground">
            <div className="flex items-center gap-6 text-xs font-mono text-muted-foreground flex-1 basis-1/3">
                <div className="flex flex-col items-center">
                    <span className="text-emerald-600 font-bold text-lg leading-none">2</span>
                    <span className="text-[10px] tracking-wider">AGENTS ACTIVE</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-primary font-bold text-lg leading-none">4</span>
                    <span className="text-[10px] tracking-wider">TASKS IN QUEUE</span>
                </div>
            </div>

            <div className="flex items-center justify-center shrink-0 -translate-x-5">
                <div className="flex bg-muted/50 border border-border p-1 rounded-lg gap-1">
                    <button
                        onClick={() => setActiveView('queue')}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all",
                            activeView === 'queue' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-muted"
                        )}
                    >
                        <ListTodo className="h-3.5 w-3.5" />
                        Mission Queue
                    </button>
                    <button
                        onClick={() => setActiveView('fleet')}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all",
                            activeView === 'fleet' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-muted"
                        )}
                    >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        Fleet Overwatch
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-6 text-xs font-mono flex-1 basis-1/3 justify-end">
                <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <Activity aria-hidden="true" className="h-3.5 w-3.5 text-blue-600" />
                        <span>GEMINI 40%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Cpu aria-hidden="true" className="h-3.5 w-3.5 text-blue-600" />
                        <span>CPU 0.3%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <HardDrive aria-hidden="true" className="h-3.5 w-3.5 text-amber-600" />
                        <span>DISK 12%</span>
                    </div>
                </div>

                <div className="h-6 w-px bg-border" />

                <div className="flex items-center gap-3 text-muted-foreground">
                    <span className="text-xs">19:12:00</span>
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        ONLINE
                    </Badge>
                    <button aria-label="Settings" className="p-1 rounded hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <Settings aria-hidden="true" className="h-4 w-4 hover:text-foreground cursor-pointer" />
                    </button>
                </div>
            </div>
        </header>
    )
}
