"use client"

import { useState } from "react"
import { CriticalIssuesModal } from "@/components/domain/quality/critical-issues-modal"
import { KPICard } from "@/components/domain/kpi-card"
import { QualityAgentChat } from "@/components/domain/quality/quality-agent-chat"
import { RecentIncidents } from "@/components/domain/quality/recent-incidents"
import { Activity, AlertTriangle, CheckCircle2 } from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"

import { MOCK_CRITICAL_ISSUES } from "@/lib/data/mock-quality-data"


export default function QualityPage() {
    const [isCriticalIssuesOpen, setIsCriticalIssuesOpen] = useState(false)

    return (
        <div className="space-y-4 w-full">
            {/* Overview Cards */}
            <div className="grid gap-4 md:grid-cols-4 flex-shrink-0">
                <KPICard title="Average Quality Score" value="92.4%" trend="+1.2%" trendUp={true} icon={Activity} />
                <button
                    onClick={() => setIsCriticalIssuesOpen(true)}
                    className="w-full text-left transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-xl"
                    aria-label="View critical quality issues"
                >
                    <KPICard
                        title="Critical Issues"
                        value={MOCK_CRITICAL_ISSUES.length.toString()}
                        trend="+1"
                        trendUp={false}
                        icon={AlertTriangle}
                        className="border-destructive/50 bg-destructive/5"
                    />
                </button>
                <KPICard title="Rules Monitored" value="142" icon={CheckCircle2} />
                <KPICard title="Assets Covered" value="89%" icon={CheckCircle2} />
            </div>

            {/* Split View: Agent & Recent Activity (Placeholder for Overview) */}
            <div className="flex gap-4 overflow-hidden min-h-0">
                {/* Left Col: Agent Interface (Primary) */}
                <div className="w-[450px] flex-shrink-0 flex flex-col gap-4">
                    <QualityAgentChat />
                </div>

                {/* Right Col: Recent Activity / High Level Summary (Placeholder) */}
                <div className="flex-1 flex flex-col gap-4">
                    {/* We can add a "Recent Activity" or "Quality Trend" chart here later.
                         For now, let's just show a simple placeholder or info card to fill space interactively. */}
                    {/* Recent Data Incidents Feed (Monte Carlo Style) */}
                    <RecentIncidents />
                </div>
            </div>

            <CriticalIssuesModal
                isOpen={isCriticalIssuesOpen}
                onClose={() => setIsCriticalIssuesOpen(false)}
                issues={MOCK_CRITICAL_ISSUES}
            />
        </div>
    )
}
