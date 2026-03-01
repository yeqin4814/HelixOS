"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Share2, Printer, Flag, ShieldCheck, ExternalLink } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/components/ui/toast"

export default function AssetDetailPage({ params }: { params: { id: string } }) {
    const { showToast } = useToast()
    // Mock Data for "AHA Annual Survey Database"
    const asset = {
        id: params.id,
        name: "AHA Annual Survey Database",
        description: "Comprehensive listing of US hospitals and healthcare systems, including bed counts, admissions, and financial metrics.",
        score: 98,
        tier: "Gold",
        status: "Active",
        updated: "12/24/2024",
        source: "American Hospital Association (AHA)",
        offering: "AHA Annual Survey",
        domain: "Clinical Operations",
        contract: {
            id: "CON-2024-001",
            type: "Annual Subscription",
            renewal: "12/31/2025"
        },
        stakeholders: {
            owner: "Sarah Johnson",
            steward: "Michael Chen",
            tech: "Data Engineering Team"
        }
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
                    <Button variant="ghost" size="icon" onClick={() => showToast({ title: "Link Copied", description: "Asset URL copied to clipboard.", type: "success" })}><Share2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => showToast({ title: "Print Layout Generated", description: "Preparing asset details for printing...", type: "info" })}><Printer className="h-4 w-4" /></Button>
                    <Button variant="default" className="bg-amber-600 hover:bg-amber-700 text-white" onClick={() => showToast({ title: "Access Requested", description: "Your request has been routed to the Data Owner.", type: "success" })}>Request Access</Button>
                </div>
            </div>

            {/* Title Block */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-heading font-bold text-foreground">{asset.name}</h1>
                        <p className="text-muted-foreground mt-1 text-sm max-w-3xl">{asset.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge variant="outline" className="border-emerald-500 text-emerald-600 bg-emerald-50 gap-1">
                            <ShieldCheck className="h-3 w-3" />
                            DTI: {asset.score}
                        </Badge>
                        <div className="text-xs text-muted-foreground">Updated: {asset.updated}</div>
                    </div>
                </div>
            </div>

            {/* 3-Column Detail Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Col 1: General Info */}
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                    <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground">Data Info</h3>
                    <Separator />
                    <div className="space-y-3 text-sm">
                        <div>
                            <span className="text-muted-foreground block text-xs">Source / Vendor</span>
                            <button
                                onClick={() => showToast({ title: "Vendor Profile", description: `Navigating to ${asset.source} profile...`, type: "info" })}
                                className="font-medium text-primary hover:underline flex items-center gap-1.5"
                            >
                                {asset.source}
                                <ExternalLink className="h-3 w-3" />
                            </button>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Offering</span>
                            <span className="font-medium">{asset.offering}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Domain</span>
                            <span className="font-medium">{asset.domain}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Tier</span>
                            <Badge variant="secondary" className="mt-1">{asset.tier}</Badge>
                        </div>
                    </div>
                </div>

                {/* Col 2: Contract Info */}
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                    <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground">Contract Info</h3>
                    <Separator />
                    <div className="space-y-3 text-sm">
                        <div>
                            <span className="text-muted-foreground block text-xs">Contract ID</span>
                            <span className="font-mono">{asset.contract.id}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Type</span>
                            <span>{asset.contract.type}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Renewal Date</span>
                            <span className="text-amber-600 font-medium">{asset.contract.renewal}</span>
                        </div>
                    </div>
                </div>

                {/* Col 3: Stakeholders */}
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                    <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground">Stakeholders</h3>
                    <Separator />
                    <div className="space-y-3 text-sm">
                        <div>
                            <span className="text-muted-foreground block text-xs">Data Owner</span>
                            <div className="flex items-center gap-2 mt-1">
                                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">SJ</div>
                                <span>{asset.stakeholders.owner}</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Data Steward</span>
                            <div className="flex items-center gap-2 mt-1">
                                <div className="h-6 w-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold">MC</div>
                                <span>{asset.stakeholders.steward}</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Technical Contact</span>
                            <span>{asset.stakeholders.tech}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
