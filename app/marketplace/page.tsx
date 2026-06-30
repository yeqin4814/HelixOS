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
import { fetchMarketplaceAssets } from "@/lib/services/marketplace/catalog-service"
import { RouteResilienceBoundary } from "@/components/layout/route-resilience-boundary"

// Category Card Component
function CategoryCard({ title, icon: Icon, count, href, index = 0 }: { title: string, icon: any, count: string, href?: string, index?: number }) {
    const Content = (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="group relative flex flex-col items-start gap-2.5 rounded-xl glass-quartz p-4 transition-all hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 cursor-pointer overflow-hidden h-full border-border/40"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-primary/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center text-primary ring-1 ring-primary/10 group-hover:scale-110 transition-all duration-300 shadow-sm">
                <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/55 mb-0.5">{count} Resources</p>
                <h3 className="font-heading font-bold text-[15px] text-foreground tracking-tight leading-tight group-hover:text-primary transition-colors">{title}</h3>
            </div>
            <div className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] text-primary/70 group-hover:text-primary transition-all">
                <span>Explore</span>
                <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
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
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            className="rounded-lg glass-quartz p-4 h-full flex flex-col hover:border-primary/20 transition-all group"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-primary/5 text-primary border border-primary/5 group-hover:bg-primary group-hover:text-white transition-colors shadow-sm">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <h3 className="font-heading font-bold text-[10px] text-foreground uppercase tracking-[0.18em]">{title}</h3>
                </div>
                <Button 
                    variant="ghost" 
                    className="h-8 w-8 p-0 rounded-full hover:bg-primary/10 hover:text-primary transition-all border border-transparent hover:border-primary/10"
                    onClick={onExplore}
                    aria-label={`Explore ${title}`}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
            <div className="space-y-3.5 flex-1">
                {items.map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: (index * 0.08) + (i * 0.04) }}
                        className="flex items-center gap-2.5 group/item cursor-pointer rounded-md px-2 py-1.5 -mx-2 hover:bg-muted/35 transition-colors"
                    >
                        <div className="h-1.5 w-1.5 rounded-full bg-border group-hover/item:bg-primary group-hover/item:scale-125 transition-all shadow-sm" />
                        <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-bold text-foreground group-hover/item:text-primary transition-colors truncate leading-tight">{item.label}</p>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/40 mt-0.5">{item.sub}</p>
                        </div>
                    </motion.div>
                ))}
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
            <RouteResilienceBoundary
                routeKey="marketplace"
                routeFallbackTitle="Marketplace"
                routeFallbackDescription="The Marketplace shell caught a child failure and preserved the catalog route. Reload once the failing widget is resolved."
            >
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

                {/* Summary Statistics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: "Assets", value: "156", sub: "Datasets", icon: FileText, color: "text-blue-500" },
                        { label: "Vendors", value: "42", sub: "Certified", icon: Building2, color: "text-emerald-500" },
                        { label: "Models", value: "12", sub: "Agentic", icon: Zap, color: "text-amber-500" },
                        { label: "Active Jobs", value: "8", sub: "Provisioning", icon: Activity, color: "text-rose-500" },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="glass-quartz rounded-lg p-4 border-border/30"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">{stat.label}</span>
                                <stat.icon className={cn("h-3.5 w-3.5 opacity-60", stat.color)} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-2xl font-heading font-bold tabular-nums tracking-tight">{stat.value}</span>
                                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/40">{stat.sub}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <InlineStatus feedback={feedback.feedback} />

                {/* Hero Search & Concierge */}
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/5 blur-[80px] rounded-full -z-10" />

                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col xl:flex-row gap-4 items-stretch">
                            <div className="flex-1 relative">
                                <form 
                                    onSubmit={(e) => {
                                        e.preventDefault()
                                        if (searchQuery.trim()) {
                                            router.push(`/marketplace/datasets?q=${encodeURIComponent(searchQuery)}`)
                                        }
                                    }}
                                    className="flex h-14 items-center rounded-lg border border-border glass focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all ring-offset-background"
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

                                <div className="mt-2 flex flex-wrap items-center gap-2 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/45">
                                    <span>Search vendors</span>
                                    <span className="h-1 w-1 rounded-full bg-border" />
                                    <span>Datasets</span>
                                    <span className="h-1 w-1 rounded-full bg-border" />
                                    <span>Use cases</span>
                                </div>

                                <EnterpriseSearchOverlay 
                                    query={searchQuery}
                                    onQueryChange={setSearchQuery}
                                    onClose={() => setSearchQuery("")}
                                />
                            </div>

                            <div
                                onClick={() => setIsConciergeOpen(true)}
                                className="flex items-center gap-3 px-6 h-14 glass bg-gradient-to-r from-amber-500/12 to-amber-400/8 text-amber-700 rounded-lg border border-amber-500/20 shadow-sm cursor-pointer hover:bg-amber-500/20 group transition-all"
                            >
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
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

                {/* Browse By Topic - Bento Layout */}
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">Marketplace Overview</h2>
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-border/40 to-transparent" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                        {/* Featured Category (Large) */}
                        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            <CategoryCard title="Vendors" icon={Building2} count="42" href="/marketplace/vendors" index={0} />
                            <CategoryCard title="Datasets" icon={FileText} count="156" href="/marketplace/datasets" index={1} />
                            <CategoryCard title="Products" icon={Zap} count="24" href="/marketplace/products" index={2} />
                            <CategoryCard title="Use Cases" icon={Users} count="89" href="/marketplace/use-cases" index={3} />
                        </div>

                        {/* Recent Activity (Vertical) */}
                        <div className="md:col-span-4">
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
                        </div>

                        {/* Marketplace Insights (Horizontal) */}
                        <div className="md:col-span-4">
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
                        </div>

                        <div className="md:col-span-4">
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
                        </div>

                        <div className="md:col-span-4">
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
                    </div>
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

                    <div className="rounded-lg glass-quartz p-8 border border-slate-200/50 flex flex-col xl:flex-row items-center gap-8 bg-gradient-to-br from-teal-500/5 via-background to-transparent">
                        <div className="h-20 w-20 flex-shrink-0 bg-card/80 rounded-2xl shadow-xl flex items-center justify-center p-4 border border-border/40 backdrop-blur-md">
                            <Activity className="h-10 w-10 text-teal-500" />
                        </div>
                        <div className="flex-1 text-center xl:text-left">
                            <h3 className="text-xl font-heading font-bold text-foreground mb-1">OHDSI Athena Connector</h3>
                            <p className="text-sm text-muted-foreground max-w-xl mx-auto xl:mx-0">
Standardize clinical data with 10M+ OMOP concepts. Resolve medical entities and map disparate coding systems locally.
                            </p>
                        </div>
                        <Link href="/marketplace/connectors/athena">
                            <Button className="bg-teal-600 hover:bg-teal-700 text-white font-bold h-12 px-8 rounded-lg shadow-lg shadow-teal-100 transition-all active:scale-95 whitespace-nowrap">
                                <Zap className="h-4 w-4 mr-2" />
                                Connect Athena
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
            </RouteResilienceBoundary>
        </PersonaGuard>
    )
}
