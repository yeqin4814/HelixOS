"use client"

import React, { useState } from "react"
import { StatusHeader } from "@/components/features/agent-control/status-header"
import { AgentSidebar } from "@/components/features/agent-control/agent-sidebar"
import { MissionQueue } from "@/components/features/agent-control/mission-queue"
import { FleetCenter } from "@/components/features/agent-control/fleet-center"
import { Button } from "@/components/atomic/button"
import { LayoutGrid, ListTodo, SlidersHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"

export function AgentControlTab() {
    const [activeView, setActiveView] = useState<'queue' | 'fleet'>('fleet')

    return (
        <div className="flex flex-col h-[calc(100vh-12rem)] rounded-xl border border-border bg-background overflow-hidden shadow-sm">
            <StatusHeader activeView={activeView} setActiveView={setActiveView} />

            {/* View Switcher Bar */}
            <div className="h-12 border-b border-border bg-muted/20 px-4 flex items-center justify-end shrink-0">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-8 px-6 text-xs font-mono text-muted-foreground border-r border-border mr-4">
                        <div className="flex flex-col items-center">
                            <span className="text-emerald-600 font-bold text-sm leading-none">6/6</span>
                            <span className="text-[8px] uppercase tracking-tighter">FLEET ALIVE</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-primary font-bold text-sm leading-none">12.4s</span>
                            <span className="text-[8px] uppercase tracking-tighter">AVG RESET</span>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest gap-2 bg-card">
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        Orchestration Config
                    </Button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden min-w-0">
                <AgentSidebar />
                <div className="flex-1 flex flex-col min-w-0 min-h-0">
                    {activeView === 'queue' ? <MissionQueue /> : <FleetCenter />}
                </div>
            </div>
        </div>
    )
}
