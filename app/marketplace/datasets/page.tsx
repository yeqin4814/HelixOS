"use client"

import { AssetCard } from "@/components/domain/asset-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, ShoppingCart, Filter } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MOCK_DATASETS } from "@/lib/marketplace-data"


export default function DatasetsPage() {
    const router = useRouter()
    return (
        <div className="flex h-[calc(100vh-8rem)] flex-col gap-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-heading font-bold text-foreground">Datasets Catalog</h1>
                    <p className="text-muted-foreground">Browse and filter available data assets.</p>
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
                        {MOCK_DATASETS.map((asset) => (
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
                </div>
            </div>
        </div>
    )
}
