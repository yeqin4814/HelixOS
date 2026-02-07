"use client"

import { ProductCard } from "@/components/domain/product-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, Filter, Sparkles } from "lucide-react"

// Mock Data for Data Products
const MOCK_PRODUCTS = [
    {
        id: "1",
        title: "Trial Design Cohort",
        domain: "R&D",
        description: "Optimized patient cohort definitions for oncology site selection, aggregating clinical trials and real-world data.",
        tier: "Gold" as const,
        useCases: ["Site Selection", "Feasibility", "Protocol Design"],
        sourceCount: 5,
        certified: true
    },
    {
        id: "2",
        title: "Sales Planning Analytics",
        domain: "Commercial",
        description: "Comprehensive HCP targeting inputs combining script volumes, referral patterns, and affiliation networks.",
        tier: "Silver" as const,
        useCases: ["Territory Planning", "Targeting", "Incentive Comp"],
        sourceCount: 3,
        certified: true
    },
    {
        id: "3",
        title: "Care Gaps Engine",
        domain: "Medical",
        description: "Identifies non-adherence patterns and care gaps in chronic disease populations using claims and EHR feeds.",
        tier: "Gold" as const,
        useCases: ["Adherence", "Patient Support", "Outcomes Research"],
        sourceCount: 8,
        certified: true
    },
    {
        id: "4",
        title: "Precision Treatment Response",
        domain: "R&D",
        description: "Linked genomic and clinical response data for biomarker discovery and patient stratification.",
        tier: "Gold" as const,
        useCases: ["Biomarker Discovery", "Stratification", "Safety"],
        sourceCount: 4,
        certified: false
    },
    {
        id: "5",
        title: "RWE Safety Signal Detection",
        domain: "Safety",
        description: "Post-market surveillance signals derived from social listening, spontaneous reporting, and EHR data.",
        tier: "Gold" as const,
        useCases: ["Pharmacovigilance", "Signal Detection", "Risk Mgmt"],
        sourceCount: 12,
        certified: true
    },
    {
        id: "6",
        title: "Omnichannel Marketing 360",
        domain: "Commercial",
        description: "Unified HCP engagement scoring traversing digital, personal, and congress channels.",
        tier: "Platinum" as const,
        useCases: ["Next Best Action", "Marketing Mix", "Engagement"],
        sourceCount: 15,
        certified: true
    },
    {
        id: "7",
        title: "KOL Influence Map",
        domain: "Medical",
        description: "Network analysis of Key Opinion Leaders based on publications, trials, and speaking engagements.",
        tier: "Silver" as const,
        useCases: ["KOL Identification", "Scientific Exchange", "MSL Planning"],
        sourceCount: 6,
        certified: true
    },
    {
        id: "8",
        title: "Supply Chain Risk Monitor",
        domain: "Operations",
        description: "Predictive API shortage modeling using internal inventory and external geopolitical risk data.",
        tier: "Gold" as const,
        useCases: ["Risk Mitigation", "Inventory Planning", "Sourcing"],
        sourceCount: 9,
        certified: false
    }
]

export default function ProductsPage() {
    return (
        <div className="flex h-[calc(100vh-8rem)] flex-col gap-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="h-5 w-5 text-amber-500" />
                        <h1 className="text-2xl font-heading font-bold text-foreground">Data Products Library</h1>
                    </div>
                    <p className="text-muted-foreground">High-value, curated data products combining multiple assets for specific business outcomes.</p>
                </div>
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden">
                {/* Filters Rail */}
                <aside className="w-64 flex-shrink-0 overflow-y-auto pr-4 border-r border-border hidden md:block">
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                            <Filter className="h-4 w-4" />
                            Filters
                        </div>
                        <Separator />
                        <FacetedFilter
                            title="Domain"
                            options={[
                                { label: "Commercial", value: "commercial", count: 2 },
                                { label: "R&D", value: "rnd", count: 2 },
                                { label: "Medical", value: "medical", count: 2 },
                                { label: "Safety", value: "safety", count: 1 },
                                { label: "Operations", value: "ops", count: 1 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Tier"
                            options={[
                                { label: "Platinum", value: "platinum", count: 1 },
                                { label: "Gold", value: "gold", count: 5 },
                                { label: "Silver", value: "silver", count: 2 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Use Case"
                            options={[
                                { label: "Targeting", value: "targeting", count: 4 },
                                { label: "Safety", value: "safety", count: 2 },
                                { label: "Planning", value: "planning", count: 3 },
                            ]}
                        />
                    </div>
                </aside>

                {/* Results Grid */}
                <div className="flex-1 overflow-y-auto">
                    <div className="mb-6 relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search data products..." className="pl-10 h-10" />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                        {MOCK_PRODUCTS.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
