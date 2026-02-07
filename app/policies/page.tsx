"use client"

import { PolicyList } from "@/components/domain/policy-list"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

const MOCK_POLICIES = [
    {
        id: "POL-001",
        name: "Global Data Retention Standard",
        description: "Requires all PII to be deleted after 7 years of inactivity across all regions.",
        status: "Active" as const,
        riskLevel: "High" as const,
        lastUpdated: "2 days ago",
        author: "Global Governance Office"
    },
    {
        id: "POL-002",
        name: "EU AI Act Compliance Framework",
        description: "Mandatory risk assessment for all ML models affecting patient safety or critical infrastructure.",
        status: "Draft" as const,
        riskLevel: "High" as const,
        lastUpdated: "1 week ago",
        author: "Legal & Regulatory"
    },
    {
        id: "POL-003",
        name: "Commercial Data Anonymization",
        description: "Standard operating procedure for masking HCP identifiers in commercial datasets.",
        status: "Active" as const,
        riskLevel: "Medium" as const,
        lastUpdated: "1 month ago",
        author: "Commercial Operations"
    },
    {
        id: "POL-004",
        name: "Legacy Access Control Policy (v1)",
        description: "Deprecated policy for on-premise data warehouses.",
        status: "Archived" as const,
        riskLevel: "Low" as const,
        lastUpdated: "1 year ago",
        author: "IT Security"
    }
]

export default function PolicyPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col gap-6">
            <div className="flex items-center justify-between border-b pb-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold text-foreground">Policy Center</h1>
                    <p className="text-muted-foreground">Define, simulate, and enforce governance rules.</p>
                </div>
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden">
                <aside className="w-64 flex-shrink-0 overflow-y-auto pr-4">
                    <div className="space-y-6">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search policies..." className="pl-9" />
                        </div>
                        <FacetedFilter
                            title="Status"
                            options={[
                                { label: "Active", value: "active", count: 15 },
                                { label: "Draft", value: "draft", count: 4 },
                                { label: "Archived", value: "archived", count: 32 },
                            ]}
                        />
                        <FacetedFilter
                            title="Risk Level"
                            options={[
                                { label: "High", value: "high", count: 8 },
                                { label: "Medium", value: "medium", count: 12 },
                                { label: "Low", value: "low", count: 20 },
                            ]}
                        />
                    </div>
                </aside>

                <div className="flex-1 overflow-y-auto pb-10">
                    <PolicyList policies={MOCK_POLICIES} />
                </div>
            </div>
        </div>
    )
}
