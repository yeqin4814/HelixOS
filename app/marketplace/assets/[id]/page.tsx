"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Share2, Printer, ShieldCheck, ExternalLink, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/components/ui/toast"
import { fetchAssetDetails } from "@/lib/services/marketplace-om"
import { AssetDetails } from "@/lib/domain/asset-types"

export default function AssetDetailPage({ params }: { params: { id: string } }) {
    const [asset, setAsset] = useState<AssetDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const { showToast } = useToast()

    useEffect(() => {
        async function loadAsset() {
            setLoading(true)
            const data = await fetchAssetDetails(params.id)
            setAsset(data)
            setLoading(false)
        }
        loadAsset()
    }, [params.id])

    // Loading State (FAIR UX)
    if (loading) {
        return (
            <div className="flex flex-col gap-6 pt-4 w-full pb-20">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-32" />
                    <div className="flex gap-2">
                        <Skeleton className="h-10 w-10 rounded-lg" />
                        <Skeleton className="h-10 w-10 rounded-lg" />
                        <Skeleton className="h-10 w-32 rounded-lg" />
                    </div>
                </div>
                <div className="bg-card glass border border-border rounded-xl p-8 space-y-4">
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
            </div>
        )
    }

    // Error State (FAIR Resilience)
    if (!asset) {
        return (
            <div className="flex flex-col items-center justify-center gap-6 pt-20 text-center">
                <div className="p-4 rounded-full bg-destructive/10 text-destructive">
                    <AlertCircle className="h-12 w-12" />
                </div>
                <div>
                    <h1 className="text-xl font-bold">Metadata Unreachable</h1>
                    <p className="text-muted-foreground text-sm mt-2">The requested asset could not be resolved in the OpenMetadata catalog.</p>
                </div>
                <Link href="/marketplace">
                    <Button variant="outline">Return to Catalog</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-6 pt-4 w-full pb-20">
            {/* Breadcrumbs / Actions */}
            <div className="flex items-center justify-between">
                <Link href="/marketplace" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Library
                </Link>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        showToast({ title: "Link Copied", description: "Asset URL copied to clipboard.", type: "success" })
                    }}><Share2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => window.print()}><Printer className="h-4 w-4" /></Button>
                    <Button variant="default" className="bg-amber-600 hover:bg-amber-700 text-white" onClick={() => showToast({ title: "Access Requested", description: "Your request has been routed to the Data Owner.", type: "success" })}>Request Access</Button>
                </div>
            </div>

            {/* Title Block */}
            <div className="bg-card glass border border-border rounded-xl p-8 shadow-sm">
                <div className="flex justify-between items-start">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-heading font-black text-foreground tracking-tight">{asset.title}</h1>
                            <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors uppercase text-[10px] font-black tracking-widest">{asset.type}</Badge>
                        </div>
                        <p className="text-muted-foreground text-base max-w-3xl leading-relaxed">{asset.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge variant="outline" className="border-emerald-500/50 text-emerald-600 bg-emerald-50/50 backdrop-blur-sm gap-1.5 px-3 py-1 text-xs font-bold">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Trust: {asset.trustScore}%
                        </Badge>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{asset.status} • {asset.freshness}</div>
                    </div>
                </div>
            </div>

            {/* 3-Column Detail Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Col 1: General Info */}
                <div className="bg-card glass border border-border rounded-xl p-6 shadow-sm space-y-4">
                    <h3 className="font-heading font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">Source & Context</h3>
                    <Separator className="opacity-40" />
                    <div className="space-y-4 text-sm">
                        <div className="group">
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Marketplace Source</span>
                            <div className="font-bold text-primary flex items-center gap-1.5">
                                {asset.source}
                                {asset.vendorInfo && <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />}
                            </div>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Business Domain</span>
                            <span className="font-bold text-foreground">{asset.domain}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Data Tier</span>
                            <Badge variant="outline" className="mt-0.5 border-amber-500/30 text-amber-600 bg-amber-500/5 font-black text-[10px]">{asset.tier}</Badge>
                        </div>
                    </div>
                </div>

                {/* Col 2: Contract Info */}
                <div className="bg-card glass border border-border rounded-xl p-6 shadow-sm space-y-4">
                    <h3 className="font-heading font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">Licensing Details</h3>
                    <Separator className="opacity-40" />
                    <div className="space-y-4 text-sm">
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Entitlement ID</span>
                            <span className="font-mono text-xs bg-muted/50 px-2 py-1 rounded border border-border">{asset.contract.id}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Agreement Type</span>
                            <span className="font-bold text-foreground">{asset.contract.type}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Renewal Horizon</span>
                            <span className={asset.contract.renewal === "Ongoing" ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
                                {asset.contract.renewal}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Col 3: Governance */}
                <div className="bg-card glass border border-border rounded-xl p-6 shadow-sm space-y-4">
                    <h3 className="font-heading font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">Custodians</h3>
                    <Separator className="opacity-40" />
                    <div className="space-y-4 text-sm">
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Data Owner</span>
                            <div className="flex items-center gap-2.5 mt-1">
                                <div className="h-8 w-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-xs font-black">
                                    {asset.stakeholders.owner.substring(0, 2).toUpperCase()}
                                </div>
                                <span className="font-bold text-foreground">{asset.stakeholders.owner}</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-widest mb-1.5">Data Steward</span>
                            <div className="flex items-center gap-2.5 mt-1">
                                <span className="font-medium text-foreground">{asset.stakeholders.steward}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            
            {/* Schema Preview */}
            {asset.columns && asset.columns.length > 0 && (
                <div className="bg-card glass border border-border rounded-xl p-8 shadow-sm">
                    <h3 className="font-heading font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60 mb-6">Technical Schema ({asset.columns.length} columns)</h3>
                    <div className="overflow-hidden rounded-xl border border-border/50">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                <tr>
                                    <th className="px-6 py-4">Column Name</th>
                                    <th className="px-6 py-4">Data Type</th>
                                    <th className="px-6 py-4">Description</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/40">
                                {asset.columns.map((col, i) => (
                                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs font-bold text-primary">{col.name}</td>
                                        <td className="px-6 py-4"><Badge variant="outline" className="text-[10px] font-bold opacity-60 uppercase">{col.type}</Badge></td>
                                        <td className="px-6 py-4 text-muted-foreground leading-relaxed">{col.description || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
