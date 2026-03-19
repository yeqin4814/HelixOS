"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "@/components/domain/product-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, Filter, Sparkles, Lock, ShieldCheck, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

import { fetchMarketplaceProducts } from "@/lib/services/marketplace-om"
import { DataProduct } from "@/lib/types/marketplace"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { AccessRequestWizard } from "@/components/domain/access-request/access-request-wizard"
import { RequestDetailsModal } from "@/components/domain/request-details-modal"
import { AccessRequest } from "@/components/domain/marketplace/marketplace-context"
import { PageHeader } from "@/components/ui/page-header"

export default function ProductsPage() {
    const { userRole, setUserRole, requests, isAssetApproved } = useMarketplace()
    const [baseProducts, setBaseProducts] = useState<DataProduct[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showMyAccessOnly, setShowMyAccessOnly] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState<DataProduct | null>(null)
    const [isRequestWizardOpen, setIsRequestWizardOpen] = useState(false)
    const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null)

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

    // Merge Context State with fetched Data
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

    const [searchQuery, setSearchQuery] = useState("")
    const [selectedDomains, setSelectedDomains] = useState<string[]>([])

    // Filter products based on search and domain
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             p.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesDomain = selectedDomains.length === 0 || selectedDomains.includes(p.domain.toLowerCase())
        const matchesAccess = !showMyAccessOnly || p.accessStatus === "Granted"
        return matchesSearch && matchesDomain && matchesAccess
    })

    // Calculate dynamic counts for domains
    const domainCounts = products.reduce((acc, p) => {
        const d = p.domain.toLowerCase()
        acc[d] = (acc[d] || 0) + 1
        return acc
    }, {} as Record<string, number>)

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
        <div className="flex flex-col gap-6 pt-4 w-full">
            <PageHeader
                title="Data Products Library"
                description="High-value, curated data products combining multiple assets for specific business outcomes."
                icon={Sparkles}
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
                                All Products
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
                            options={[
                                { label: "Commercial", value: "commercial", count: domainCounts["commercial"] || 0 },
                                { label: "R&D", value: "rnd", count: domainCounts["rnd"] || 0 },
                                { label: "Medical", value: "medical", count: domainCounts["medical"] || 0 },
                                { label: "Safety", value: "safety", count: domainCounts["safety"] || 0 },
                                { label: "Operations", value: "operations", count: domainCounts["operations"] || 0 },
                            ]}
                        />
                    </div>
                </aside>

                <div className="flex-1 overflow-y-auto">
                    <div className="mb-6 relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search data products…" 
                            className="pl-10 h-10" 
                            aria-label="Search data products" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center p-12">
                            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-50" />
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onRequestAccess={handleRequestAccess}
                                    showAccessActions={userRole === "Business User"}
                                />
                            ))}
                        </div>
                    )}
                    {!isLoading && filteredProducts.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
                            <Lock className="h-10 w-10 mb-4 opacity-20" />
                            <p>No products found matching your search or filters.</p>
                        </div>
                    )}
                </div>
            </div>

            {isRequestWizardOpen && selectedProduct && (
                <AccessRequestWizard
                    isOpen={isRequestWizardOpen}
                    onClose={() => setIsRequestWizardOpen(false)}
                    assetTitle={selectedProduct.title}
                    assetId={selectedProduct.id}
                />
            )}

            {selectedRequest && selectedProduct && (
                <RequestDetailsModal
                    isOpen={!!selectedRequest}
                    onClose={() => setSelectedRequest(null)}
                    assetTitle={selectedProduct.title}
                    status={selectedRequest.status}
                    reasoning={selectedRequest.reasoning}
                    justification={selectedRequest.justification}
                    timestamp={selectedRequest.timestamp}
                    approvedDuration={selectedRequest.approvedDuration}
                />
            )}
        </div>
    )
}
