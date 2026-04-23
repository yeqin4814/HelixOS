"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Button } from "@/components/atomic/button"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import {
    Search,
    Layers,
    Zap,
    FileText,
    Building2,
    Users,
    Star,
    Clock,
    ShoppingCart,
    ChevronRight,
    Activity
} from "lucide-react"
import { PageHeader } from "@/components/atomic/page-header"
import { PersonaGuard } from "@/components/layout/persona-guard"
import { useRouter } from "next/navigation"
import { fetchMarketplaceAssets } from "@/lib/services/marketplace-om"

// Category Card Component
function CategoryCard({ title, icon: Icon, count, href, index = 0 }: { title: string, icon: any, count: string, href?: string, index?: number }) {
    const Content = (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.03 }}
            className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl glass p-6 transition-all hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-0.5 cursor-pointer overflow-hidden h-full"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-12 w-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="text-center relative z-10">
                <h3 className="font-heading font-bold text-lg text-foreground tracking-tight">{title}</h3>
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">{count} Resources</p>
            </div>
        </motion.div>
    )

    if (href) {
        return <Link href={href} target="_self" className="block h-full">{Content}</Link>
    }

    return Content
}

// Widget List Component
function WidgetList({ title, items, icon: Icon, index = 0, onExplore }: { title: string, items: { href?: string; label: string; sub?: string }[], icon: any, index?: number, onExplore?: () => void }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="rounded-2xl glass p-5 shadow-sm h-full flex flex-col hover:shadow-xl transition-shadow"
        >
            <div className="flex items-center gap-3 mb-4">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/10">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-heading font-bold text-[11px] text-foreground uppercase tracking-widest">{title}</h3>
            </div>
            <div className="space-y-3 flex-1">
                {items.map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: (index * 0.1) + (i * 0.05) }}
                        className="flex items-start gap-2.5 group cursor-pointer"
                    >
                        <div className="h-7 w-7 rounded-lg bg-muted/50 flex-shrink-0 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-[color,background-color,border-color] border border-transparent group-hover:border-primary/20">
                            <ChevronRight className="h-4 w-4" />
                        </div>
                        <div className="pt-0.5">
                            <p className="text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-tight">{item.label}</p>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/50 mt-1">{item.sub}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border/40">
                <Button variant="ghost" className="h-auto p-0 text-[10px] font-bold uppercase tracking-widest text-primary hover:bg-transparent hover:text-primary/70 outline-none focus-visible:ring-1 focus-visible:ring-primary" onClick={onExplore}>
                    Explore Directory &rarr;
                </Button>
            </div>
        </motion.div>
    )
}

import dynamic from "next/dynamic"

const AgenticConciergeModal = dynamic(() => import("./components/agentic-concierge-modal").then(mod => mod.AgenticConciergeModal), { ssr: false });
const EnterpriseSearchOverlay = dynamic(() => import("./components/enterprise-search-overlay").then(mod => mod.EnterpriseSearchOverlay), { ssr: false });

export default function MarketplacePage() {
    const searchParams = useSearchParams()
    const assetId = searchParams.get("asset")
    const router = useRouter()

    const [isConciergeOpen, setIsConciergeOpen] = useState(false)
    const [selectedAssetForConcierge, setSelectedAssetForConcierge] = useState<any>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const feedback = useFeedback()

    useEffect(() => {
        if (assetId) {
            fetchMarketplaceAssets().then(datasets => {
                const asset = datasets.find(a => a.id === assetId)
                if (asset) {
                    setSelectedAssetForConcierge(asset)
                    setIsConciergeOpen(true)
                }
            })
        }
    }, [assetId])

    return (
        <PersonaGuard requiredRole="business_user">
            <div className="flex flex-col gap-6 w-full tabular-nums">
                {/* Agentic Concierge Modal */}
                <AgenticConciergeModal
                    isOpen={isConciergeOpen}
                    onClose={() => setIsConciergeOpen(false)}
                    asset={selectedAssetForConcierge}
                />

                <PageHeader
                    title="Agentic"
                    secondaryTitle="Marketplace"
                    description="Discover, analyze, and provision elite data assets across the enterprise."
                    badge="Catalog Enabled"
                    badgeVariant="emerald"
                    icon={ShoppingCart}
                />
                <InlineStatus feedback={feedback.feedback} />

                {/* Hero Search & Concierge */}
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/5 blur-[80px] rounded-full -z-10" />

                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col xl:flex-row gap-4 items-stretch">
                            <div className="flex-1 relative">
                                <form 
                                    onSubmit={(e) => {
                                        e.preventDefault()
                                        if (searchQuery.trim()) {
                                            router.push(`/marketplace/datasets?q=${encodeURIComponent(searchQuery)}`)
                                        }
                                    }}
                                    className="flex h-14 items-center rounded-2xl border border-border glass focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all ring-offset-background"
                                >
                                    <Search className="ml-5 h-5 w-5 text-muted-foreground/60" />
                                    <input
                                        type="text"
                                        name="marketplace-search"
                                        aria-label="Search the Enterprise Data Catalog"
                                        placeholder="Search the Enterprise Data Catalog…"
                                        autoComplete="off"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="flex-1 h-full bg-transparent border-0 px-5 text-sm md:text-base font-medium focus:outline-none placeholder:text-muted-foreground/40"
                                    />
                                    <div className="hidden md:flex h-full px-5 border-l border-border/50 items-center gap-2">
                                        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                                            <span className="text-xs">⌘</span>K
                                        </kbd>
                                    </div>
                                </form>

                                <EnterpriseSearchOverlay 
                                    query={searchQuery}
                                    onQueryChange={setSearchQuery}
                                    onClose={() => setSearchQuery("")}
                                />
                            </div>

                            <div
                                onClick={() => setIsConciergeOpen(true)}
                                className="flex items-center gap-3 px-6 h-14 glass bg-amber-500/10 text-amber-600 rounded-2xl border border-amber-500/20 shadow-sm cursor-pointer hover:bg-amber-500/20 group transition-all"
                            >
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
                                    <Zap className="h-4 w-4 fill-white" />
                                </div>
                                <div className="flex flex-col items-start leading-tight">
                                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-80">Concierge</span>
                                    <span className="text-xs font-bold tracking-tight">Active Support</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Browse By Topic */}
                <div>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 mb-4"
                    >
                        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 text-wrap-balance">Library Topics</h2>
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-border/50 to-transparent" />
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                        <CategoryCard title="Vendors" icon={Building2} count="42" href="/marketplace/vendors" index={0} />
                        <CategoryCard title="Datasets" icon={FileText} count="156" href="/marketplace/datasets" index={1} />
                        <CategoryCard title="Products" icon={Zap} count="24" href="/marketplace/products" index={2} />
                        <CategoryCard title="Use Cases" icon={Users} count="89" href="/marketplace/use-cases" index={3} />
                        <CategoryCard title="Compare" icon={Layers} count="12" href="/marketplace/compare" index={4} />
                    </div>
                </div>

                {/* Widget Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 pb-10">
                    <WidgetList
                        index={0}
                        title="Recommended"
                        icon={Star}
                        onExplore={() => router.push('/marketplace/datasets')}
                        items={[
                            { label: "American Hospital Association (AHA)", sub: "Vendor" },
                            { label: "Amplify Health", sub: "Vendor" },
                            { label: "AHA Annual Survey Database", sub: "Offering" },
                            { label: "AMA Physician Masterfile", sub: "Asset" }
                        ]}
                    />
                    <WidgetList
                        index={1}
                        title="Popular"
                        icon={Zap}
                        onExplore={() => router.push('/marketplace/datasets')}
                        items={[
                            { label: "AHA Annual Survey Database", sub: "Offering" },
                            { label: "DDD Commercial Insights", sub: "Offering" },
                            { label: "IDV Claims Data", sub: "Offering" },
                            { label: "AMA Physician Masterfile", sub: "Offering" }
                        ]}
                    />
                    <WidgetList
                        index={2}
                        title="Recent"
                        icon={Clock}
                        onExplore={() => router.push('/marketplace/datasets')}
                        items={[
                            { label: "DDD Weekly Feed", sub: "Dataset" },
                            { label: "Symphony APLD", sub: "Dataset" },
                            { label: "AHA IT Healthcare Database", sub: "Dataset" },
                            { label: "AMA Physician Masterfile", sub: "Dataset" }
                        ]}
                    />
                    <WidgetList
                        index={3}
                        title="Favorites"
                        icon={Users}
                        onExplore={() => router.push('/marketplace/datasets')}
                        items={[
                            { label: "Patient segmentation for Brand X", sub: "Marketing" },
                            { label: "Oncology Site Selection", sub: "R&D" },
                            { label: "HCP Targeting Analysis", sub: "Commercial" },
                            { label: "Territory Alignment", sub: "Sales" }
                        ]}
                    />
                </div>

                {/* OHDSI Athena Connector Section */}
                <div className="mb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 mb-4"
                    >
                        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 focus:outline-none">Medical Ontology Federated</h2>
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-border/50 to-transparent" />
                    </motion.div>

                    <div className="rounded-2xl glass p-8 border border-slate-200/50 flex flex-col xl:flex-row items-center gap-8 bg-gradient-to-br from-teal-500/5 to-transparent">
                        <div className="h-20 w-20 flex-shrink-0 bg-card rounded-2xl shadow-xl flex items-center justify-center p-4 border border-border">
                            <Activity className="h-10 w-10 text-teal-500" />
                        </div>
                        <div className="flex-1 text-center xl:text-left">
                            <h3 className="text-xl font-heading font-bold text-foreground mb-1">OHDSI Athena Connector</h3>
                            <p className="text-sm text-muted-foreground max-w-xl mx-auto xl:mx-0">
Standardize clinical data with 10M+ OMOP concepts. Resolve medical entities and map disparate coding systems locally.
                            </p>
                        </div>
                        <Link href="/marketplace/connectors/athena">
                            <Button
                                className="bg-teal-600 hover:bg-teal-700 text-white font-bold h-12 px-8 rounded-xl shadow-lg shadow-teal-100 transition-all active:scale-95 whitespace-nowrap"
                            >
                                <Zap className="h-4 w-4 mr-2" />
        Connect Athena
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </PersonaGuard>
    )
}
