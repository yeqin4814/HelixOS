"use client"

import React from "react"
import { MissionControlPanel } from "@/components/features/command-center/mission-control-panel"
import { CommandCenterTabShell } from "@/components/features/command-center/command-center-tab-shell"

export default function MissionControlPage() {
    return (
        <div className="animate-in fade-in duration-500 motion-reduce:animate-none">
            <CommandCenterTabShell
                title="Mission Control"
                subtitle="Live orchestration surface for intervention signals, operational routing, and high-priority controls."
            >
                <MissionControlPanel />
            </CommandCenterTabShell>
        </div>
    )
}
