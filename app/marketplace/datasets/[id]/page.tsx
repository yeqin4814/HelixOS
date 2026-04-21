"use client"

import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Separator } from "@/components/atomic/separator"
import { ArrowLeft, Share2, Printer, ShieldCheck, Database, Calendar, Users, FileText, CheckCircle2, Sparkles, ExternalLink } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useMarketplace } from "@/components/features/marketplace/marketplace-context"
import dynamic from "next/dynamic"
import { useToast } from "@/components/atomic/toast"
import { Loader2 } from "lucide-react"

import { DataEconomicsDashboard } from "@/components/features/marketplace/data-economics-dashboard"
import { SyntheticTwinPlayground } from "@/components/features/marketplace/synthetic-twin-playground"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/atomic/tabs"
import { notFound, useParams } from "next/navigation"
import { fetchAssetDetails } from "@/lib/services/marketplace-om"
import { AssetDetails } from "@/lib/domain/asset-types"

const AccessRequestWizard = dynamic(() => import("@/components/features/access-request/access-request-wizard").then(mod => mod.AccessRequestWizard), {
    ssr: false,
    loading: () => null
})

export default function DatasetDetailPage() {
    const params = useParams()
    const rawId = params.id
    const id = (Array.isArray(rawId) ? rawId[0] : rawId) || ""
    
    const [asset, setAsset] = useState<AssetDetails | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const { isAssetApproved } = useMarketplace()
    const { showToast } = useToast()
    const [isRequestOpen, setIsRequestOpen] = useState(false)

    useEffect(() => {
        async function loadAsset() {
            setIsLoading(true)
            const details = await fetchAssetDetails(id)
            setAsset(details)
            setIsLoading(false)
        }
        loadAsset()
    }, [id])

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse font-medium">Decompressing Knowledge Objects...</p>
            </div>
        )
    }

    if (!asset) {
        return (
            <div className="p-8 max-w-7xl mx-auto flex flex-col items-center justify-center gap-4 text-center">
                <h1 className="text-2xl font-bold">Quantum Signature Not Found</h1>
                <p className="text-muted-foreground">The asset ID &ldquo;{id}&rdquo; is not indexed in the current data plane.</p>
                <Link href="/marketplace/datasets">
                    <Button variant="outline">Back to Catalog</Button>
                </Link>
            </div>
        )
    }

    const isApproved = isAssetApproved(id)

    return (
        <div className="flex flex-col gap-6 px-6 w-full pb-20">
            {/* Breadcrumbs / Actions */}
            <div className="flex items-center justify-between">
                <Link href="/marketplace/datasets" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Datasets
                </Link>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => showToast({ title: "Link Copied", description: "Asset URL copied to clipboard.", type: "success" })}><Share2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => showToast({ title: "Print Layout Generated", description: "Preparing asset details for printing...", type: "info" })}><Printer className="h-4 w-4" /></Button>

                    {isApproved ? (
                        <Button variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-700 cursor-default">
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Access Granted
                        </Button>
                    ) : (
                        <Button
                            variant="default"
                            className="bg-primary hover:bg-primary/90"
                            onClick={() => setIsRequestOpen(true)}
                        >
                            Request Access
                        </Button>
                    )}
                </div>
            </div>

            <AccessRequestWizard
                isOpen={isRequestOpen}
                onClose={() => setIsRequestOpen(false)}
                assetTitle={asset.title}
                assetId={asset.id}
            />

            {/* Title Block */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start">
                    <div className="flex gap-4">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                            <Database className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-heading font-bold text-foreground">{asset.title}</h1>
                            <p className="text-muted-foreground mt-1 text-sm max-w-3xl">{asset.description}</p>
                            <div className="flex items-center gap-3 mt-3">
                                <Badge variant="secondary" className="font-normal">
                                    {asset.domain}
                                </Badge>
                                <span className="text-xs text-muted-foreground">•</span>
                                <span className="text-xs text-muted-foreground">{asset.size}</span>
                                <span className="text-xs text-muted-foreground">•</span>
                                <span className="text-xs text-muted-foreground">{asset.rows} Records</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge variant="outline" className="border-emerald-500 text-emerald-600 bg-emerald-50 gap-1 px-3 py-1">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Trust Score: {asset.trustScore}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            Updated: {asset.freshness}
                        </div>
                    </div>
                </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="mb-6 h-12 w-full justify-start bg-transparent border-b border-border rounded-none p-0">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-6 text-sm font-semibold">
                        Overview & Metadata
                    </TabsTrigger>
                    <TabsTrigger value="synthetic" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-6 text-sm font-semibold text-blue-600 data-[state=inactive]:text-blue-600/70 border-b-2 border-transparent">
                        <Sparkles className="h-4 w-4 mr-2" />
                        Safe Preview Playground
                    </TabsTrigger>
                    <TabsTrigger value="economics" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-6 text-sm font-semibold text-emerald-600 data-[state=inactive]:text-emerald-600/70 border-b-2 border-transparent">
                        <Database className="h-4 w-4 mr-2" />
                        Data Economics
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Col 1: General Info & Vendor Enrichment */}
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <FileText className="h-4 w-4" /> Data Profile
                            </h3>
                            <Separator />
                            <div className="space-y-4 text-sm">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="text-muted-foreground block text-xs font-bold uppercase tracking-widest opacity-60 mb-1">Source Vendor</span>
                                        <button
                                            onClick={() => asset.vendorInfo && showToast({ title: "Vendor Contact", description: `Contact ${asset.vendorInfo.contact} for procurement queries.`, type: "info" })}
                                            className="flex items-center gap-1.5 font-bold text-primary hover:underline transition-all"
                                        >
                                            {asset.source}
                                            {asset.vendorInfo && <ExternalLink className="h-3 w-3" />}
                                        </button>
                                    </div>
                                    <div>
                                        <span className="text-muted-foreground block text-xs font-bold uppercase tracking-widest opacity-60 mb-1">Domain</span>
                                        <span className="font-bold">{asset.domain}</span>
                                    </div>
                                </div>
                                
                                {asset.vendorInfo && (
                                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase text-primary/60">Marketplace Licensing</span>
                                            <Badge variant="outline" className="text-[10px] h-4 bg-white border-primary/20 text-primary">
                                                {asset.licenseInfo?.status}
                                            </Badge>
                                        </div>
                                        <Separator className="bg-primary/10" />
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <span className="text-[10px] text-muted-foreground font-bold uppercase">Renewal Date</span>
                                                <div className="text-xs font-bold text-amber-600">{asset.licenseInfo?.renewalDate}</div>
                                            </div>
                                            <div>
                                                <span className="text-[10px] text-muted-foreground font-bold uppercase">Contract Type</span>
                                                <div className="text-xs font-bold">{asset.licenseInfo?.type}</div>
                                            </div>
                                        </div>
                                        <div className="pt-1">
                                            <span className="text-[10px] text-muted-foreground font-bold uppercase">Cost Center</span>
                                            <div className="text-xs font-mono font-medium">{asset.licenseInfo?.costCenter || "N/A"}</div>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <span className="text-muted-foreground block text-xs font-bold uppercase tracking-widest opacity-60 mb-1">Data Classification</span>
                                    <Badge variant={asset.tier === 'Gold' ? 'default' : 'secondary'} className="mt-1">
                                        {asset.tier}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Col 2: Schema / Technical Info */}
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <Database className="h-4 w-4" /> Schema Preview
                            </h3>
                            <Separator />
                            <div className="space-y-3">
                                {asset.columns?.map((col, i) => (
                                    <div key={i} className="flex justify-between items-start text-sm">
                                        <div>
                                            <div className="font-mono text-xs font-semibold text-foreground">{col.name}</div>
                                            <div className="text-[10px] text-muted-foreground">{col.description}</div>
                                        </div>
                                        <Badge variant="outline" className="text-[10px] h-5 mono">
                                            {col.type}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Col 3: Stakeholders */}
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <Users className="h-4 w-4" /> Stakeholders
                            </h3>
                            <Separator />
                            <div className="space-y-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground block text-xs">Data Owner</span>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold border border-blue-200">
                                            RD
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{asset.stakeholders?.owner}</span>
                                            <span className="text-[10px] text-muted-foreground">Accountable</span>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block text-xs">Data Steward</span>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold border border-purple-200">
                                            EC
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{asset.stakeholders?.steward}</span>
                                            <span className="text-[10px] text-muted-foreground">Responsible</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </TabsContent>

                <TabsContent value="synthetic" className="mt-0">
                    <SyntheticTwinPlayground datasetId={asset.id} isApproved={isApproved} />
                </TabsContent>

                <TabsContent value="economics" className="mt-6">
                    <DataEconomicsDashboard datasetId={asset.id} isApproved={isApproved} />
                </TabsContent>
            </Tabs>
        </div>
    )
}
