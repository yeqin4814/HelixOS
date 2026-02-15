"use client"

import React from "react"
import { TrustedAIDashboard } from "@/components/domain/trusted-ai-dashboard"
import { ShieldCheck, Info } from "lucide-react"

// Mock models for the dashboard - in production this would come from an API
const MOCK_MODELS = [
    {
        id: "1",
        name: "Clinical Trial Recruit Predictor",
        version: "2.4.0",
        risk: "high",
        status: "prod",
    },
    {
        id: "2",
        name: "Commercial Sales Forecasting",
        version: "1.1.2",
        risk: "medium",
        status: "prod",
    },
    {
        id: "3",
        name: "Compound Discovery AI",
        version: "0.8.5",
        risk: "low",
        status: "staging",
    },
    {
        id: "4",
        name: "Patient Outcome Scorer",
        version: "2.1.0",
        risk: "high",
        status: "prod",
    },
]

export default function TrustedAIPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between border-b border-border/50 pb-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-inner">
                        <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-heading font-bold">Trusted AI Agent Panel</h2>
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider font-semibold">
                            Executive Governance & Risk Oversight
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border text-[10px] text-muted-foreground font-medium">
                    <Info className="h-3 w-3" />
                    Governance Policy v1.2 Active
                </div>
            </div>

            <TrustedAIDashboard models={MOCK_MODELS} />
        </div>
    )
}
