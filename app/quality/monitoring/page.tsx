"use client"

import { useState } from "react"
import { QualityRuleList } from "@/components/features/quality-rule-list"
import { FacetedFilter } from "@/components/features/faceted-filter"
import { Input } from "@/components/atomic/input"
import { Search } from "lucide-react"

import { MOCK_RULES } from "@/lib/data/mock-quality-data"

export default function ContinuousMonitoringPage() {
    const [statusFilter, setStatusFilter] = useState<string[]>([])
    const [typeFilter, setTypeFilter] = useState<string[]>([])

    return (
        <div className="flex gap-6 h-[calc(100vh-12rem)] overflow-hidden">
            <aside className="w-64 flex-shrink-0 overflow-y-auto pr-4 space-y-6">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search rules…" className="pl-9" />
                </div>
                <FacetedFilter
                    title="Status"
                    selectedValues={statusFilter}
                    onSelect={setStatusFilter}
                    options={[
                        { label: "Pass", value: "pass", count: 120 },
                        { label: "Warning", value: "warning", count: 15 },
                        { label: "Fail", value: "fail", count: 7 },
                    ]}
                />
                <FacetedFilter
                    title="Rule Type"
                    selectedValues={typeFilter}
                    onSelect={setTypeFilter}
                    options={[
                        { label: "Completeness", value: "completeness", count: 45 },
                        { label: "Validity", value: "validity", count: 30 },
                        { label: "Accuracy", value: "accuracy", count: 25 },
                        { label: "Timeliness", value: "timeliness", count: 42 },
                    ]}
                />
            </aside>

            <div className="flex-1 overflow-y-auto pb-10">
                <QualityRuleList rules={MOCK_RULES} />
            </div>
        </div>
    )
}
