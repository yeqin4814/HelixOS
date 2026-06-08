"use client"

import React from "react"
import { RequestsTab } from "@/components/features/command-center/requests-tab"
import { CommandCenterTabShell } from "@/components/features/command-center/command-center-tab-shell"

export default function RequestsPage() {
    return (
        <div className="animate-in fade-in duration-500 motion-reduce:animate-none">
            <CommandCenterTabShell
                title="Requests"
                subtitle="Access and policy request queue with SLA-aware prioritization and escalation visibility."
            >
                <RequestsTab />
            </CommandCenterTabShell>
        </div>
    )
}
