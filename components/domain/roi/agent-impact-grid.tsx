"use client"

import React from "react"
import { Bot, Shield, Clock, FileCheck, BrainCircuit, Activity } from "lucide-react"

const AGENT_IMPACTS = [
    {
        id: "broker",
        agent: "The Autonomous Broker",
        metric: "Hours Saved",
        value: "640h",
        description: "Time saved via automated DUA generation and policy negotiation.",
        icon: Clock,
        color: "text-blue-500",
        bg: "bg-blue-500/10",
        borderColor: "border-blue-500/20"
    },
    {
        id: "watchman",
        agent: "The Watchman",
        metric: "Pipeline Downtime Avoided",
        value: "$850K",
        description: "Cost avoidance from blocking 14 malformed data loads before consumption.",
        icon: Activity,
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        borderColor: "border-emerald-500/20"
    },
    {
        id: "gatekeeper",
        agent: "The Gatekeeper",
        metric: "Auto-Approvals",
        value: "82%",
        description: "Routine access requests automatically granted without human intervention.",
        icon: FileCheck,
        color: "text-purple-500",
        bg: "bg-purple-500/10",
        borderColor: "border-purple-500/20"
    },
    {
        id: "sentinel",
        agent: "The Sentinel",
        metric: "Compliance Drift Prevented",
        value: "12 Incidents",
        description: "Proactive alerting on schema changes that violated GDPR masking rules.",
        icon: Shield,
        color: "text-amber-500",
        bg: "bg-amber-500/10",
        borderColor: "border-amber-500/20"
    },
    {
        id: "shopper",
        agent: "The Personal Shopper",
        metric: "Discovery Time Reduced",
        value: "45%",
        description: "Faster time-to-insight through semantic intent mapping and recommendation.",
        icon: BrainCircuit,
        color: "text-indigo-500",
        bg: "bg-indigo-500/10",
        borderColor: "border-indigo-500/20"
    },
    {
        id: "curator",
        agent: "The Curator",
        metric: "Duplicates Deprecated",
        value: "34 Datasets",
        description: "Storage and compute cost savings from automatically flagging redundant assets.",
        icon: Bot,
        color: "text-rose-500",
        bg: "bg-rose-500/10",
        borderColor: "border-rose-500/20"
    }
];

export function AgentImpactGrid() {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {AGENT_IMPACTS.map((impact) => (
                <div key={impact.id} className={`rounded-xl border ${impact.borderColor} bg-card p-6 shadow-sm hover:shadow-md transition-all group`}>
                    <div className="flex items-start justify-between mb-4">
                        <div className={`p-2 rounded-lg ${impact.bg}`}>
                            <impact.icon className={`h-5 w-5 ${impact.color}`} />
                        </div>
                        <div className="text-right">
                            <span className="text-2xl font-bold tracking-tight">{impact.value}</span>
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-1">{impact.metric}</p>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg">{impact.agent}</h4>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2 group-hover:line-clamp-none transition-all">
                            {impact.description}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    )
}
