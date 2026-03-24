"use client"

import { useState, useEffect } from "react"
import { AssetCard } from "@/components/domain/asset-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, ShoppingCart, Filter, ShieldCheck, Lock } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { useAuth } from "@/components/auth-context"
import { PageHeader } from "@/components/ui/page-header"
import { Database, Loader2 } from "lucide-react"
import { fetchMarketplaceAssets } from "@/lib/services/marketplace-om"
import { AssetDetails } from "@/lib/domain/asset-types"
import { Domain } from "@/lib/domain/marketplace/domain"
import { useDomainStats } from "@/lib/hooks/use-domain-stats"

export default function DatasetsPage() {
    const router = useRouter()
    const { isAssetApproved } = useMarketplace()
    const { isAdmin, isCDO } = useAuth()
    const [showMyAccessOnly, setShowMyAccessOnly] = useState(false)
    const [selectedDomains, setSelectedDomains] = useState<string[]>([])
    const [selectedTiers, setSelectedTiers] = useState<string[]>([])
    const [selectedStandards, setSelectedStandards] = useState<string[]>([])
    const searchParams = useSearchParams()
    const urlQuery = searchParams.get("q")
    const [searchQuery, setSearchQuery] = useState(urlQuery || "")
    const [datasets, setDatasets] = useState<AssetDetails[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (urlQuery) {
            setSearchQuery(urlQuery)
        }
    }, [urlQuery])

    useEffect(() => {
        fetchMarketplaceAssets().then(data => {
            setDatasets(data)
            setIsLoading(false)
        })
    }, [])

    const domainCounts = useDomainStats(datasets)

    const filteredDatasets = datasets.filter(d => {
        const matchesAccess = !showMyAccessOnly || isAssetApproved(d.id)
        const matchesDomain = selectedDomains.length === 0 || selectedDomains.includes(new Domain(d.domain || "").toString())
        const matchesTier = selectedTiers.length === 0 || selectedTiers.includes((d.tier || "").toLowerCase())
        const matchesStandards = selectedStandards.length === 0 || d.standards?.some(s => selectedStandards.includes(s.toLowerCase()))
        const matchesSearch = !searchQuery ||
            d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.standards?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))

        return matchesAccess && matchesDomain && matchesTier && matchesStandards && matchesSearch
    })

    // Moved to hook/context

    const availableDomains = [
        { label: "Commercial", value: "commercial", count: domainCounts["commercial"] || 0 },
        { label: "R&D", value: "rnd", count: (domainCounts["r&d"] || 0) + (domainCounts["rnd"] || 0) },
        { label: "Medical", value: "medical", count: domainCounts["medical"] || 0 },
        { label: "Safety", value: "safety", count: domainCounts["safety"] || 0 },
        { label: "Operations", value: "operations", count: domainCounts["operations"] || 0 },
    ]

    const availableTiers = Array.from(new Set(datasets.map(d => d.tier))).filter(Boolean).map(tier => ({
        label: tier,
        value: tier.toLowerCase(),
        count: datasets.filter(d => d.tier === tier).length
    }));

    return (
        <div className="flex flex-col gap-6 pt-4 w-full">
            {/* Header */}
            <PageHeader
                title="Datasets Catalog"
                description="Browse and filter available data assets."
                icon={Database}
            >
                <div className="flex items-center gap-4">
                    {!(isAdmin || isCDO) && (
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
                            selectedValues={selectedDomains}
                            onSelect={setSelectedDomains}
                            options={availableDomains}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Standards"
                            selectedValues={selectedStandards}
                            onSelect={setSelectedStandards}
                            options={[
                                { label: "CDISC (SDTM/ADaM)", value: "cdisc", count: 5 },
                                { label: "OMOP (RWE)", value: "omop", count: 3 },
                                { label: "OHDSI", value: "ohdsi", count: 2 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Tier"
                            selectedValues={selectedTiers}
                            onSelect={setSelectedTiers}
                            options={availableTiers}
                        />
                    </div>
                </aside>

                {/* Results Grid */}
                <div className="flex-1 overflow-y-auto">
                    <div className="mb-6 relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search within datasets (e.g. CDISC, OMOP)…"
                            className="pl-10 h-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {isLoading ? (
                            <div className="col-span-full flex flex-col items-center justify-center p-20 text-muted-foreground bg-muted/10 rounded-3xl border border-dashed border-border">
                                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                                <p className="text-sm font-medium">Syncing with OpenMetadata Catalog...</p>
                            </div>
                        ) : filteredDatasets.map((asset) => (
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
