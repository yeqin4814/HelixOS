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


export default function DatasetsPage() {
    const router = useRouter()
    const { isAssetApproved, userRole } = useMarketplace()
    const [showMyAccessOnly, setShowMyAccessOnly] = useState(false)

    const filteredDatasets = MOCK_DATASETS.filter(d =>
        !showMyAccessOnly || isAssetApproved(d.id)
    )

    return (
        <div className="flex h-[calc(100vh-8rem)] flex-col gap-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-heading font-bold text-foreground">Datasets Catalog</h1>
                    <p className="text-muted-foreground">Browse and filter available data assets.</p>
                </div>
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
                                { label: "Clinical", value: "clinical", count: 12 },
                                { label: "Commercial", value: "commercial", count: 8 },
                                { label: "R&D", value: "rnd", count: 15 },
                                { label: "Operations", value: "ops", count: 5 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Tier"
                            options={[
                                { label: "Gold", value: "gold", count: 12 },
                                { label: "Silver", value: "silver", count: 14 },
                                { label: "Bronze", value: "bronze", count: 8 },
                            ]}
                        />
                        <Separator />
                        <FacetedFilter
                            title="Freshness"
                            options={[
                                { label: "Real-time", value: "realtime", count: 3 },
                                { label: "Daily", value: "daily", count: 45 },
                                { label: "Weekly", value: "weekly", count: 12 },
                            ]}
                        />
                    </div>
                </aside>

                {/* Results Grid */}
                <div className="flex-1 overflow-y-auto">
                    <div className="mb-6 relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search within datasets..." className="pl-10 h-10" />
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
