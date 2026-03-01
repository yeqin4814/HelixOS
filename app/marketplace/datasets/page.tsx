"use client"

import { useState } from "react"
import { AssetCard } from "@/components/domain/asset-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, ShoppingCart, Filter, ShieldCheck, Lock } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MOCK_DATASETS } from "@/lib/marketplace-data"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { PageHeader } from "@/components/ui/page-header"
import { Database } from "lucide-react"


export default function DatasetsPage() {
    const router = useRouter()
    const { isAssetApproved, userRole } = useMarketplace()
    const [showMyAccessOnly, setShowMyAccessOnly] = useState(false)
    const [domainFilter, setDomainFilter] = useState<string | null>(null)
    const [tierFilter, setTierFilter] = useState<string | null>(null)
    const [standardsFilter, setStandardsFilter] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState("")

    const filteredDatasets = MOCK_DATASETS.filter(d => {
        const matchesAccess = !showMyAccessOnly || isAssetApproved(d.id)
        const matchesDomain = !domainFilter || d.domain.toLowerCase() === domainFilter.toLowerCase()
        const matchesTier = !tierFilter || d.tier.toLowerCase() === tierFilter.toLowerCase()
        const matchesStandards = !standardsFilter || d.standards?.some(s => s.toLowerCase() === standardsFilter.toLowerCase())
        const matchesSearch = !searchQuery ||
            d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.standards?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))

        return matchesAccess && matchesDomain && matchesTier && matchesStandards && matchesSearch
    })

    return (
        <div className="flex flex-col gap-6 pt-4 w-full">
            {/* Header */}
            <PageHeader
                title="Datasets Catalog"
                description="Browse and filter available data assets."
                icon={Database}
            >
                <div className="flex items-center gap-4">
                    {userRole !== "Management" && (
                        <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-lg border border-border">
                            <Button
                                variant={!showMyAccessOnly ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setShowMyAccessOnly(false)}
                                className="text-xs"
                            >
                                All Datasets
                            </Button>
                            <Button
                                variant={showMyAccessOnly ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setShowMyAccessOnly(true)}
                                className="text-xs gap-2"
                            >
                                <ShieldCheck className="h-3 w-3" />
                                My Access
                            </Button>
                        </div>
                    )}
                </div>
            </PageHeader>

            <div className="flex gap-6 overflow-hidden">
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
                            activeValue={domainFilter}
                            onFilterChange={setDomainFilter}
                            options={[
                                { label: "Clinical", value: "clinical", count: 12 },
                                { label: "Commercial", value: "commercial", count: 8 },
                                { label: "R&D", value: "rnd", count: 15 },
                                { label: "Operations", value: "ops", count: 5 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Standards"
                            activeValue={standardsFilter}
                            onFilterChange={setStandardsFilter}
                            options={[
                                { label: "CDISC (SDTM/ADaM)", value: "cdisc", count: 5 },
                                { label: "OMOP (RWE)", value: "omop", count: 3 },
                                { label: "Controlled Terminology", value: "controlled terminology", count: 2 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Tier"
                            activeValue={tierFilter}
                            onFilterChange={setTierFilter}
                            options={[
                                { label: "Gold", value: "gold", count: 12 },
                                { label: "Silver", value: "silver", count: 14 },
                                { label: "Bronze", value: "bronze", count: 8 },
                            ]}
                        />
                    </div>
                </aside>

                {/* Results Grid */}
                <div className="flex-1 overflow-y-auto">
                    <div className="mb-6 relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search within datasets (e.g. CDISC, OMOP)..."
                            className="pl-10 h-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {filteredDatasets.map((asset) => (
                            <div
                                key={asset.id}
                                onClick={() => router.push(`/marketplace/datasets/${asset.id}`)}
                                className="block h-full transition-transform cursor-pointer"
                                role="button"
                                tabIndex={0}
                            >
                                <AssetCard asset={asset} />
                            </div>
                        ))}
                    </div>
                    {filteredDatasets.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
                            <Lock className="h-10 w-10 mb-4 opacity-20" />
                            <p>No datasets found matching your filters.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
