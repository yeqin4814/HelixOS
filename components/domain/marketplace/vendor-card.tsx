"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Building2, FileText, CheckCircle2, Star, ShieldCheck, ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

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

interface VendorCardProps {
    vendor: VendorProps
    className?: string
}

export function VendorCard({ vendor, className }: VendorCardProps) {
    return (
        <div className={cn(
            "group relative flex flex-col rounded-[2rem] border border-border/50 bg-card p-7 shadow-sm transition-all duration-500 hover:shadow-premium hover:-translate-y-1.5 hover:border-discovery/30 overflow-hidden dark:bg-white/[0.02] backdrop-blur-xl",
            className
        )}>
            <div className="absolute inset-0 bg-gradient-to-br from-discovery/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-700" />
            
            {/* Header */}
            <div className="relative z-10 flex items-start justify-between mb-8">
                <div className="flex items-center gap-5">
                    <div className="h-14 w-14 rounded-2xl bg-muted/50 border border-border/50 flex items-center justify-center text-discovery font-bold text-xl shadow-sm group-hover:bg-discovery/10 group-hover:border-discovery/20 transition-all duration-700 text-heading-lab">
                        {vendor.logo}
                    </div>
                    <div>
                        <h3 className="text-xl text-foreground font-semibold group-hover:text-discovery transition-colors duration-300 leading-tight text-heading-lab">
                            {vendor.name}
                        </h3>
                        <div className="flex items-center gap-3 mt-2.5">
                            <Badge variant={vendor.status === "Active" ? "default" : "secondary"} className="text-[9px] h-5.5 font-bold uppercase tracking-widest px-2.5 bg-discovery/10 text-discovery border-discovery/20 text-data">
                                {vendor.status}
                            </Badge>
                            <div className="flex items-center text-[10px] text-amber-500 font-bold text-data">
                                <Star className="h-3.5 w-3.5 fill-amber-500 mr-1.5" />
                                {vendor.reviewScore.toFixed(1)}
                            </div>
                        </div>
                    </div>
                </div>
                <Button variant="outline" size="sm" className="gap-2.5 h-10 text-[10px] font-bold uppercase tracking-widest rounded-xl border-border/50 hover:bg-muted/50 hover:border-discovery/20 transition-all text-data" asChild>
                    <Link href={`#contract-${vendor.contractId}`}>
                        <FileText className="h-4 w-4 text-discovery/60" />
                        Contract
                    </Link>
                </Button>
            </div>

            <p className="relative z-10 text-sm font-medium text-muted-foreground/70 mb-10 line-clamp-2 min-h-[44px] leading-relaxed tracking-tight">
                {vendor.description}
            </p>

            <Separator className="mb-8 opacity-20 bg-border/50" />

            {/* Key Metrics Grid */}
            <div className="relative z-10 grid grid-cols-2 gap-6 text-sm mb-8">
                <div className="space-y-1.5">
                    <span className="text-[10px] text-muted-foreground/50 uppercase font-bold tracking-[0.2em] text-data">Active Assets</span>
                    <div className="flex items-center gap-2.5 font-bold text-foreground tracking-tight">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {vendor.activeLicenses} Licensed
                    </div>
                </div>
                <div className="space-y-1.5">
                    <span className="text-[10px] text-muted-foreground/50 uppercase font-bold tracking-[0.2em] text-data">SLA Target</span>
                    <div className="flex items-center gap-2.5 font-bold text-foreground tracking-tight overflow-hidden text-ellipsis whitespace-nowrap">
                        <ShieldCheck className="h-4 w-4 text-discovery/70" />
                        {vendor.sla.delivery}
                    </div>
                </div>
            </div>

            {/* SLA Details Footer */}
            <div className="relative z-10 mt-auto rounded-2xl bg-muted/30 p-5 space-y-3 border border-border/20 glass-premium">
                <div className="flex justify-between items-center bg-white/5 p-1 rounded-lg">
                    <span className="text-muted-foreground/70 font-bold uppercase tracking-widest text-[9px] text-data pl-2">Delivery Method</span>
                    <span className="font-bold text-foreground text-[10px] text-data bg-muted/50 px-2 py-1 rounded-md border border-border/10">{vendor.sla.support}</span>
                </div>
                <div className="flex justify-between items-center bg-white/5 p-1 rounded-lg">
                    <span className="text-muted-foreground/70 font-bold uppercase tracking-widest text-[9px] text-data pl-2">Data Freshness</span>
                    <span className="font-bold text-emerald-500 text-[10px] text-data bg-emerald-500/5 px-2 py-1 rounded-md border border-emerald-500/10">{vendor.sla.uptime}</span>
                </div>
            </div>

            <Button variant="ghost" className="relative z-10 w-full mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 hover:text-discovery justify-between group-hover:bg-discovery/5 rounded-xl h-11 px-5 transition-all duration-300 text-data">
                View Vendor Profile
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Button>
        </div>
    )
}

