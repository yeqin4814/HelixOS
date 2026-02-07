"use client"

import { QualityRuleList } from "@/components/domain/quality-rule-list"
import { KPICard } from "@/components/domain/kpi-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Search, Activity, AlertTriangle, CheckCircle2 } from "lucide-react"

const MOCK_RULES = [
    {
        id: "QR-001",
        name: "Patient ID Completeness",
        assetName: "Global Oncology Trials",
        type: "Completeness" as const,
        lastRun: "10 mins ago",
        status: "Pass" as const,
        score: 99.8,
        threshold: 98
    },
    {
        id: "QR-002",
        name: "Duplicate Claim Check",
        assetName: "North America Payer Claims",
        type: "Accuracy" as const,
        lastRun: "1 hour ago",
        status: "Warning" as const,
        score: 94.2,
        threshold: 95
    },
    {
        id: "QR-003",
        name: "Schema Validation (FHIR)",
        assetName: "EHR Integration Stream",
        type: "Validity" as const,
        lastRun: "Real-time",
        status: "Pass" as const,
        score: 100,
        threshold: 100
    },
    {
        id: "QR-004",
        name: "PII Masking Verification",
        assetName: "EU Commercial Sales",
        type: "Validity" as const,
        lastRun: "3 hours ago",
        status: "Fail" as const,
        score: 85,
        threshold: 100
    }
]

export default function QualityPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col gap-6">
            <div className="flex items-center justify-between border-b pb-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold text-foreground">Quality Center</h1>
                    <p className="text-muted-foreground">Monitor data health, create profiling rules, and track issues.</p>
                </div>
            </div>

            {/* Overview Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <KPICard title="Average Quality Score" value="92.4%" trend="+1.2%" trendUp={true} icon={Activity} />
                <KPICard title="Critical Issues" value="3" trend="+1" trendUp={false} icon={AlertTriangle} />
                <KPICard title="Rules Monitored" value="142" icon={CheckCircle2} />
                <KPICard title="Assets Covered" value="89%" icon={CheckCircle2} />
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden mt-2">
                <aside className="w-64 flex-shrink-0 overflow-y-auto pr-4">
                    <div className="space-y-6">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search rules..." className="pl-9" />
                        </div>
                        <FacetedFilter
                            title="Status"
                            options={[
                                { label: "Pass", value: "pass", count: 120 },
                                { label: "Warning", value: "warning", count: 15 },
                                { label: "Fail", value: "fail", count: 7 },
                            ]}
                        />
                        <FacetedFilter
                            title="Rule Type"
                            options={[
                                { label: "Completeness", value: "completeness", count: 45 },
                                { label: "Validity", value: "validity", count: 30 },
                                { label: "Accuracy", value: "accuracy", count: 25 },
                                { label: "Timeliness", value: "timeliness", count: 42 },
                            ]}
                        />
                    </div>
                </aside>

                <div className="flex-1 overflow-y-auto pb-10">
                    <QualityRuleList rules={MOCK_RULES} />
                </div>
            </div>
        </div>
    )
}
