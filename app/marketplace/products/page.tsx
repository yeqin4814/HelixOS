"use client"

import { useState } from "react"
import { ProductCard } from "@/components/domain/product-card"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, Filter, Sparkles, Lock, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

import { MOCK_PRODUCTS } from "@/lib/data/mock-marketplace-data"
import { DataProduct } from "@/lib/types/marketplace"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { AccessRequestWizard } from "@/components/domain/access-request/access-request-wizard"
import { RequestDetailsModal } from "@/components/domain/request-details-modal"
import { AccessRequest } from "@/components/domain/marketplace/marketplace-context"

export default function ProductsPage() {
    const { userRole, setUserRole, requests, isAssetApproved } = useMarketplace()
    // We use the mock data as base, but override access status from context
    const [baseProducts] = useState(MOCK_PRODUCTS)
    const [showMyAccessOnly, setShowMyAccessOnly] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState<DataProduct | null>(null)
    const [isRequestWizardOpen, setIsRequestWizardOpen] = useState(false)

    // Merge Context State with Mock Data
    const products = baseProducts.map((p): DataProduct => {
        // 1. Check if approved
        if (isAssetApproved(p.id)) {
            return { ...p, accessStatus: "Granted" }
        }
        // 2. Check if pending request exists
        const pendingReq = requests.find(r => r.assetId === p.id && r.status !== "REJECTED")
        if (pendingReq) {
            return { ...p, accessStatus: "Requested" }
        }
        return p
    })

    const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null)

    // Filter products based on access status if toggle is on
    const filteredProducts = products.filter(p =>
        !showMyAccessOnly || p.accessStatus === "Granted"
    )

    const handleRequestAccess = (product: DataProduct) => {
        setSelectedProduct(product)

        // Check if there is already a pending or approved request
        const existingRequest = requests.find(r => r.assetId === product.id && r.status !== "REJECTED")

        if (existingRequest) {
            setSelectedRequest(existingRequest)
        } else {
            setIsRequestWizardOpen(true)
        }
    }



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
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onRequestAccess={handleRequestAccess}
                                showAccessActions={userRole === "Business User"}
                            />
                        ))}
                    </div>
                    {filteredProducts.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
                            <Lock className="h-10 w-10 mb-4 opacity-20" />
                            <p>No products found matching your filters.</p>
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
