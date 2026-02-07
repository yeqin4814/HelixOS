"use client"

import { Cpu, HardDrive, Activity, Sun, Settings } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function StatusHeader() {
    return (
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 text-card-foreground">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 font-bold tracking-wider">
                    <Activity className="h-5 w-5 text-primary" />
                    <span>AGENT CONTROL</span>
                </div>

                <div className="flex items-center gap-6 text-xs font-mono text-muted-foreground">
                    <div className="flex flex-col items-center">
                        <span className="text-emerald-600 font-bold text-lg leading-none">2</span>
                        <span className="text-[10px] tracking-wider">AGENTS ACTIVE</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-primary font-bold text-lg leading-none">4</span>
                        <span className="text-[10px] tracking-wider">TASKS IN QUEUE</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6 text-xs font-mono">
                <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-blue-600" />
                        <span>GEMINI 40%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Cpu className="h-3.5 w-3.5 text-blue-600" />
                        <span>CPU 0.3%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <HardDrive className="h-3.5 w-3.5 text-amber-600" />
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
                    <Settings className="h-4 w-4 hover:text-foreground cursor-pointer" />
                </div>
            </div>
        </header>
    )
}
