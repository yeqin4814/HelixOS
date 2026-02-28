"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Building2, FileText, CheckCircle2, Star, ShieldCheck, ArrowUpRight } from "lucide-react"
import Link from "next/link"

interface VendorProps {
    id: string
    name: string
    logo: string // placeholder text for now
    description: string
    activeLicenses: number
    reviewScore: number
    sla: {
        uptime: string
        delivery: string
        support: string
    }
    contractId: string
    status: "Active" | "Under Review" | "Negotiating"
    pharmaScore?: number
}

export function VendorCard({ vendor }: { vendor: VendorProps }) {
    return (
        <div className="group relative flex flex-col rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                        {vendor.logo}
                    </div>
                    <div>
                        <h3 className="font-heading font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                            {vendor.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                            <Badge variant={vendor.status === "Active" ? "default" : "secondary"} className="text-[10px] h-5">
                                {vendor.status}
                            </Badge>
                            <div className="flex items-center text-xs text-amber-500 font-medium">
                                <Star className="h-3 w-3 fill-amber-500 mr-1" />
                                {vendor.reviewScore.toFixed(1)}
                            </div>
                            {vendor.pharmaScore && (
                                <div className="flex items-center text-[10px] text-primary font-bold bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10">
                                    <ShieldCheck className="h-2.5 w-2.5 mr-1" />
                                    {vendor.pharmaScore}% PEF
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <Button variant="outline" size="sm" className="gap-2 h-8 text-xs" asChild>
                    <Link href={`#contract-${vendor.contractId}`}>
                        <FileText className="h-3 w-3" />
                        Contract
                    </Link>
                </Button>
            </div>

            <p className="text-sm text-muted-foreground mb-6 line-clamp-2 min-h-[40px]">
                {vendor.description}
            </p>

            <Separator className="mb-4" />

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div className="space-y-1">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">Active Assets</span>
                    <div className="flex items-center gap-2 font-medium">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        {vendor.activeLicenses} Licensed
                    </div>
                </div>
                <div className="space-y-1">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">SLA Terms</span>
                    <div className="flex items-center gap-2 font-medium text-xs">
                        <ShieldCheck className="h-4 w-4 text-blue-500" />
                        {vendor.sla.delivery}
                    </div>
                </div>
            </div>

            {/* SLA Details Footer */}
            <div className="mt-auto rounded-lg bg-muted/50 p-3 text-xs space-y-2">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery Method:</span>
                    <span className="font-medium">{vendor.sla.support}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Data Freshness:</span>
                    <span className="font-medium text-emerald-600">{vendor.sla.uptime}</span>
                </div>
            </div>

            <Button variant="ghost" className="w-full mt-4 text-xs font-medium text-muted-foreground hover:text-primary justify-between group-hover:bg-primary/5">
                View Vendor Profile
                <ArrowUpRight className="h-3 w-3" />
            </Button>
        </div>
    )
}
