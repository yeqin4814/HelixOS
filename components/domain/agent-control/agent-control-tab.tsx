"use client"

import { StatusHeader } from "@/components/domain/agent-control/status-header"
import { AgentSidebar } from "@/components/domain/agent-control/agent-sidebar"
import { MissionQueue } from "@/components/domain/agent-control/mission-queue"

export function AgentControlTab() {
    return (
        <div className="flex flex-col h-[calc(100vh-12rem)] rounded-xl border border-border bg-background overflow-hidden shadow-sm">
            <StatusHeader />
            <div className="flex flex-1 overflow-hidden min-w-0">
                <AgentSidebar />
                <MissionQueue />
            </div>
        </div>
    )
}
