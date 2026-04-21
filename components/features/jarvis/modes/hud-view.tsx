"use client"

import React from "react"
import { EcosystemHealth } from "@/components/features/jarvis/ecosystem-health"
import { ClinicalTrialVelocity } from "@/components/features/jarvis/trial-velocity"
import { RiskRadar } from "@/components/features/jarvis/risk-radar"
import { PipelineWatch, ComplianceSentinel } from "@/components/features/jarvis/pipeline-sentinel"
import { DecisionLog } from "@/components/features/jarvis/decision-log"

export function HUDLeftSidebar() {
    return (
        <div className="flex flex-col gap-10 p-8">
            <EcosystemHealth />
            <ClinicalTrialVelocity />
            <RiskRadar />
        </div>
    )
}

export function HUDRightSidebar() {
    return (
        <div className="w-[450px] z-20 transition-colors duration-700 h-full">
            <DecisionLog />
        </div>
    )
}

export function HUDFooter() {
    return (
        <footer className="p-8 pb-24 px-12 grid grid-cols-2 gap-8 border-t border-slate-200 dark:border-white/5 backdrop-blur-md transition-colors duration-700">
            <PipelineWatch />
            <ComplianceSentinel />
        </footer>
    )
}
