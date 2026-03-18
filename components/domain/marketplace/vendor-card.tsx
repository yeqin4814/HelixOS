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
        <div className="group relative flex flex-col rounded-3xl border border-border/50 bg-card p-6 shadow-sm transition-all hover:shadow-premium hover:-translate-y-1 hover:border-primary/40 dark:border-white/5 overflow-hidden dark:bg-white/[0.02] backdrop-blur-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-500" />
            
            {/* Header */}
            <div className="relative z-10 flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-muted border border-border/50 flex items-center justify-center text-primary font-bold text-lg shadow-sm group-hover:bg-primary/10 group-hover:border-primary/20 transition-all">
                        {vendor.logo}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors leading-tight">
                            {vendor.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-2">
                            <Badge variant={vendor.status === "Active" ? "default" : "secondary"} className="text-[10px] h-5 font-bold uppercase tracking-widest px-2 bg-primary/10 text-primary border-primary/20">
                                {vendor.status}
                            </Badge>
                            <div className="flex items-center text-xs text-amber-500 font-bold">
                                <Star className="h-3 w-3 fill-amber-500 mr-1" />
                                {vendor.reviewScore.toFixed(1)}
                            </div>
                        </div>
                    </div>
                </div>
                <Button variant="outline" size="sm" className="gap-2 h-9 text-[10px] font-bold uppercase tracking-widest rounded-xl border-border/50 hover:bg-muted" asChild>
                    <Link href={`#contract-${vendor.contractId}`}>
                        <FileText className="h-3.5 w-3.5" />
                        Contract
                    </Link>
                </Button>
            </div>

            <p className="relative z-10 text-xs font-medium text-muted-foreground/80 mb-8 line-clamp-2 min-h-[40px] leading-relaxed">
                {vendor.description}
            </p>

            <Separator className="mb-6 opacity-30" />

            {/* Key Metrics Grid */}
            <div className="relative z-10 grid grid-cols-2 gap-4 text-sm mb-6">
                <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground/60 uppercase font-bold tracking-widest">Active Assets</span>
                    <div className="flex items-center gap-2 font-bold text-foreground">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        {vendor.activeLicenses} Licensed
                    </div>
                </div>
                <div className="space-y-1">
                    <span className="text-[10px] text-muted-foreground/60 uppercase font-bold tracking-widest">SLA Terms</span>
                    <div className="flex items-center gap-2 font-bold text-foreground overflow-hidden text-ellipsis whitespace-nowrap">
                        <ShieldCheck className="h-4 w-4 text-blue-500" />
                        {vendor.sla.delivery}
                    </div>
                </div>
            </div>

            {/* SLA Details Footer */}
            <div className="relative z-10 mt-auto rounded-2xl bg-muted/40 p-4 text-[10px] space-y-2 border border-border/30">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-bold uppercase tracking-widest">Delivery Method</span>
                    <span className="font-bold text-foreground">{vendor.sla.support}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-bold uppercase tracking-widest">Data Freshness</span>
                    <span className="font-bold text-emerald-500">{vendor.sla.uptime}</span>
                </div>
            </div>

            <Button variant="ghost" className="relative z-10 w-full mt-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary justify-between group-hover:bg-primary/5 rounded-xl h-10 px-4">
                View Vendor Profile
                <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
        </div>
    )
}
