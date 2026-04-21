"use client"

import React from "react"
import { MissionControlPanel } from "@/components/features/command-center/mission-control-panel"

export default function MissionControlPage() {
    return (
        <div className="animate-in fade-in duration-500">
            <MissionControlPanel />
        </div>
    )
}
