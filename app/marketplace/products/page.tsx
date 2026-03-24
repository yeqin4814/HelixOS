"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "@/components/domain/product-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Search, Sparkles, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

import { fetchMarketplaceProducts } from "@/lib/services/marketplace-om"
import { DataProduct } from "@/lib/types/marketplace"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { useAuth } from "@/components/auth-context"
import { AccessRequestWizard } from "@/components/domain/access-request/access-request-wizard"
import { RequestDetailsModal } from "@/components/domain/request-details-modal"
import { AccessRequest } from "@/components/domain/marketplace/marketplace-context"
import { PageHeader } from "@/components/ui/page-header"
import { Domain } from "@/lib/domain/marketplace/domain"
import { useDomainStats } from "@/lib/hooks/use-domain-stats"

export default function ProductsPage() {
    const { requests, isAssetApproved } = useMarketplace()
    const { isAdmin, isCDO } = useAuth()
    const [baseProducts, setBaseProducts] = useState<DataProduct[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showMyAccessOnly, setShowMyAccessOnly] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState<DataProduct | null>(null)
    const [isRequestWizardOpen, setIsRequestWizardOpen] = useState(false)
    const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedDomains, setSelectedDomains] = useState<string[]>([])

    useEffect(() => {
        const load = async () => {
             setIsLoading(true)
             try {
                const data = await fetchMarketplaceProducts()
                setBaseProducts(data)
             } catch (e) {
                console.error(e)
             } finally {
                setIsLoading(false)
             }
        }
        load()
    }, [])

    const products = baseProducts.map((p): DataProduct => {
        if (isAssetApproved(p.id)) {
            return { ...p, accessStatus: "Granted" }
        }
        const pendingReq = requests.find(r => r.assetId === p.id && r.status !== "REJECTED")
        if (pendingReq) {
            return { ...p, accessStatus: "Requested" }
        }
        return p
    })

    const domainCounts = useDomainStats(products)

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             p.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesDomain = selectedDomains.length === 0 || selectedDomains.includes(new Domain(p.domain).toString())
        const matchesAccess = !showMyAccessOnly || p.accessStatus === "Granted"
        return matchesSearch && matchesDomain && matchesAccess
    })

    const handleRequestAccess = (product: DataProduct) => {
        setSelectedProduct(product)
        const existingRequest = requests.find(r => r.assetId === product.id && r.status !== "REJECTED")
        if (existingRequest) {
            setSelectedRequest(existingRequest)
        } else {
            setIsRequestWizardOpen(true)
        }
    }

    return (
        <div className="flex flex-col gap-6 pt-4 w-full tabular-nums">
            <PageHeader
                title="Data Products Library"
                description="High-value, curated data products combining multiple assets for specific business outcomes."
                icon={Sparkles}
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
                                All Products
                            </Button>
                            <Button
                                variant={showMyAccessOnly ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setShowMyAccessOnly(true)}
                                className="text-xs"
                            >
                                My Access
                            </Button>
                        </div>
                    )}
                </div>
            </PageHeader>

            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input
                        placeholder="Search data products..."
                        className="w-full bg-muted/50 border-border rounded-xl pl-10 pr-4 h-11 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm outline-none"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <FacetedFilter
                        title="Domain"
                        options={[
                            { label: "Commercial", value: "commercial", count: domainCounts["commercial"] || 0 },
                            { label: "Medical", value: "medical", count: domainCounts["medical"] || 0 },
                            { label: "R&D", value: "rd", count: domainCounts["rd"] || 0 },
                            { label: "Clinical", value: "clinical", count: domainCounts["clinical"] || 0 }
                        ]}
                        selectedValues={selectedDomains}
                        onSelect={setSelectedDomains}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                    <p className="text-sm font-medium text-muted-foreground animate-pulse">Synchronizing Products from OpenMetadata...</p>
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 border border-dashed rounded-3xl bg-muted/20 opacity-60">
                    <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
                        <Search className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-bold">No Products Found</h3>
                    <p className="text-sm text-muted-foreground max-w-xs text-center mt-2">Try adjusting your filters or search query to find the data products you need.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onRequestAccess={() => handleRequestAccess(product)}
                            showAccessActions
                        />
                    ))}
                </div>
            )}

            <AccessRequestWizard
                assetTitle={selectedProduct?.title || ""}
                assetId={selectedProduct?.id || ""}
                isOpen={isRequestWizardOpen}
                onClose={() => setIsRequestWizardOpen(false)}
            />

            <RequestDetailsModal
                isOpen={!!selectedRequest}
                onClose={() => setSelectedRequest(null)}
                assetTitle={selectedProduct?.title || ""}
                status={selectedRequest?.status || ("" as any)}
                reasoning={selectedRequest?.reasoning || []}
                justification={selectedRequest?.justification || ""}
                timestamp={selectedRequest?.timestamp || ""}
            />
        </div>
    )
}
