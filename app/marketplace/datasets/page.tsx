"use client"

import { useState, useEffect } from "react"
import { AssetCard } from "@/components/features/asset-card"
import { FacetedFilter } from "@/components/features/faceted-filter"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Separator } from "@/components/atomic/separator"
import { Search, ShoppingCart, Filter, ShieldCheck, Lock } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMarketplace } from "@/components/features/marketplace/marketplace-context"
import { useAuth } from "@/components/auth-context"
import { PageHeader } from "@/components/atomic/page-header"
import { Database, Loader2 } from "lucide-react"
import { fetchMarketplaceAssets } from "@/lib/services/marketplace/catalog-service"
import { AssetDetails } from "@/lib/domain/asset-types"
import { Domain } from "@/lib/domain/marketplace/domain"
import { useDomainStats } from "@/lib/hooks/use-domain-stats"
import { motion, AnimatePresence } from "framer-motion"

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

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    } as const

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 20
            }
        }
    } as const


    return (
        <div className="flex flex-col gap-8 pt-4 w-full">
            {/* Header */}
            <PageHeader
                title="Datasets Catalog"
                description="Browse and filter available data assets."
                icon={Database}
                className="text-heading-lab"
            >
                <div className="flex items-center gap-4">
                    {!(isAdmin || isCDO) && (
                        <div className="flex items-center gap-2 bg-muted/30 p-1.5 rounded-lg border border-border glass-premium">
                            <Button
                                variant={!showMyAccessOnly ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setShowMyAccessOnly(false)}
                                className="text-xs font-medium rounded-lg"
                            >
                                All Datasets
                            </Button>
                            <Button
                                variant={showMyAccessOnly ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setShowMyAccessOnly(true)}
                                className="text-xs font-medium rounded-lg gap-2"
                            >
                                <ShieldCheck className="h-3 w-3" />
                                My Access
                            </Button>
                        </div>
                    )}
                </div>
            </PageHeader>

            <div className="flex gap-8 overflow-hidden min-h-[calc(100vh-12rem)]">
                {/* Filters Rail */}
                <aside className="w-64 flex-shrink-0 overflow-y-auto pr-6 border-r border-border/50 hidden md:block no-scrollbar">
                    <div className="space-y-8">
                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground/80 tracking-tight">
                            <Filter className="h-4 w-4 text-discovery" />
                            FILTERS
                        </div>
                        <Separator className="bg-border/50" />
                        <FacetedFilter
                            title="Domain"
                            selectedValues={selectedDomains}
                            onSelect={setSelectedDomains}
                            options={availableDomains}
                        />
                        <Separator className="bg-border/50" />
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
                        <Separator className="bg-border/50" />
                        <FacetedFilter
                            title="Tier"
                            selectedValues={selectedTiers}
                            onSelect={setSelectedTiers}
                            options={availableTiers}
                        />
                    </div>
                </aside>

                {/* Results Grid */}
                <div className="flex-1 overflow-y-auto pr-2 no-scrollbar">
                    <div className="mb-8 relative group">
                        <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground group-focus-within:text-discovery transition-colors duration-300" />
                        <Input
                            placeholder="Search within datasets (e.g. CDISC, OMOP)…"
                            className="pl-12 h-11 bg-muted/20 border-border/50 rounded-lg focus:ring-discovery/20 focus:border-discovery transition-all duration-300 glass"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <AnimatePresence mode="wait">
                        {isLoading ? (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="col-span-full flex flex-col items-center justify-center p-20 text-muted-foreground bg-muted/5 rounded-lg border border-dashed border-border/50 glass-premium"
                            >
                                <Loader2 className="h-10 w-10 animate-spin text-discovery mb-4 opacity-50" />
                                <p className="text-sm font-medium tracking-tight">Syncing with OpenMetadata Catalog...</p>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="discovery-grid-v2"
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                className="grid-discovery"
                            >
                                {filteredDatasets.map((asset) => (
                                    <motion.div
                                        key={asset.id}
                                        variants={itemVariants}
                                        layout
                                        onClick={() => router.push(`/marketplace/datasets/${asset.id}`)}
                                        className="h-full transition-all duration-300 hover:z-10"
                                        role="button"
                                        tabIndex={0}
                                    >
                                        <AssetCard asset={asset} className="h-full border-discovery/5 hover:border-discovery/20 glass transition-all duration-500 hover:glow-discovery" />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {!isLoading && filteredDatasets.length === 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center p-24 text-muted-foreground bg-muted/5 rounded-lg border border-dashed border-border/50"
                        >
                            <Lock className="h-12 w-12 mb-4 opacity-10" />
                            <p className="text-sm font-medium text-muted-foreground/60">No datasets found matching your filters.</p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    )
}

