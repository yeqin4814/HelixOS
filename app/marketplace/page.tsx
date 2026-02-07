"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Building2, Database, FileText, Layers, Users, ChevronRight, Star, Clock, Zap } from "lucide-react"

import Link from "next/link"

// Category Card Component
function CategoryCard({ title, icon: Icon, count, href }: { title: string, icon: any, count: string, href?: string }) {
    const Content = (
        <div className="group relative flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-lg hover:border-primary/50 cursor-pointer overflow-hidden h-full">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <Icon className="h-6 w-6" />
            </div>
            <div className="text-center relative z-10">
                <h3 className="font-heading font-semibold text-lg text-foreground">{title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{count} Items</p>
            </div>
        </div>
    )

    if (href) {
        return <Link href={href} className="block h-full">{Content}</Link>
    }

    return Content
}

// ... (WidgetList remains unchanged) ...

// Inside MarketplacePage component ...
// ...
{/* Browse By Topic */ }
<div>
    <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Browse the Library by Topic</h2>
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <CategoryCard title="Vendors" icon={Building2} count="42" href="/marketplace/vendors" />
        <CategoryCard title="Datasets" icon={FileText} count="156" href="/marketplace/datasets" />
        <CategoryCard title="Products" icon={Zap} count="24" href="/marketplace/products" />
        <CategoryCard title="Use Cases" icon={Users} count="89" />
        <CategoryCard title="Data Comparison" icon={Layers} count="12" />
    </div>
</div>

// Widget List Component
function WidgetList({ title, items, icon: Icon }: { title: string, items: any[], icon: any }) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-heading font-semibold text-sm text-foreground uppercase tracking-wider">{title}</h3>
            </div>
            <div className="space-y-3">
                {items.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 group cursor-pointer">
                        <div className="h-8 w-8 rounded bg-muted flex-shrink-0 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                            <ChevronRight className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">{item.label}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{item.sub}</p>
                        </div>
                    </div>
                ))}
            </div>
            <Button variant="link" className="mt-4 h-auto p-0 text-xs text-primary">View All</Button>
        </div>
    )
}

export default function MarketplacePage() {
    return (
        <div className="flex flex-col gap-8 p-8 max-w-7xl mx-auto w-full">

            {/* Hero Search & Concierge */}
            <div className="space-y-6">
                <div className="flex flex-col gap-4">
                    {/* Header removed */}
                </div>

                <div className="flex gap-4 items-stretch">
                    <div className="flex-1 relative">
                        <div className="flex h-14 items-center rounded-lg border border-input bg-card shadow-sm focus-within:ring-2 focus-within:ring-ring">
                            <button className="h-full px-4 border-r border-border text-sm font-medium text-muted-foreground hover:text-foreground">
                                Assets, Vdr...
                            </button>
                            <Search className="ml-4 h-5 w-5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search Data Library..."
                                className="flex-1 h-full bg-transparent border-0 px-4 text-base focus:outline-none placeholder:text-muted-foreground/50"
                            />
                        </div>
                    </div>

                    <Button variant="secondary" className="h-14 px-6 text-sm font-medium shadow-sm bg-muted hover:bg-muted/80 text-foreground border border-border">
                        My Saved Searches
                    </Button>

                    <div className="flex items-center gap-3 px-6 h-14 bg-amber-600 text-white rounded-lg shadow-md cursor-pointer hover:bg-amber-700 transition-colors">
                        <div className="flex flex-col items-start leading-tight">
                            <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">Have Questions?</span>
                            <span className="text-sm font-bold">Contact Data Concierge</span>
                        </div>
                        <ChevronRight className="h-5 w-5 opacity-80" />
                    </div>
                </div>
            </div>

            {/* Browse By Topic */}
            <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Browse the Library by Topic</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <CategoryCard title="Vendors" icon={Building2} count="42" href="/marketplace/vendors" />
                    <CategoryCard title="Datasets" icon={FileText} count="156" href="/marketplace/datasets" />
                    <CategoryCard title="Products" icon={Zap} count="24" href="/marketplace/products" />
                    <CategoryCard title="Use Cases" icon={Users} count="89" />
                    <CategoryCard title="Data Comparison" icon={Layers} count="12" />
                </div>
            </div>

            {/* Widget Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <WidgetList
                    title="Recommended for you"
                    icon={Star}
                    items={[
                        { label: "American Hospital Association (AHA)", sub: "Vendor" },
                        { label: "Amplify Health (formerly RealHealthData)", sub: "Vendor" },
                        { label: "AHA Annual Survey Database", sub: "Offering" },
                        { label: "AMA Physician Masterfile", sub: "Asset" }
                    ]}
                />
                <WidgetList
                    title="Popular Data Offerings"
                    icon={Zap}
                    items={[
                        { label: "AHA Annual Survey Database", sub: "Offering" },
                        { label: "DDD", sub: "Offering" },
                        { label: "IDV", sub: "Offering" },
                        { label: "AMA Physician Masterfile", sub: "Offering" }
                    ]}
                />
                <WidgetList
                    title="Recently Added Assets"
                    icon={Clock}
                    items={[
                        { label: "DDD Weekly", sub: "Dataset" },
                        { label: "Symphony APLD", sub: "Dataset" },
                        { label: "AHA IT Healthcare Database", sub: "Dataset" },
                        { label: "AMA Physician Masterfile", sub: "Dataset" }
                    ]}
                />
                <WidgetList
                    title="Favorite Use Cases"
                    icon={Users}
                    items={[
                        { label: "Patient segmentation for Brand X", sub: "Marketing" },
                        { label: "Oncology Clinical Trial Site Selection", sub: "R&D" },
                        { label: "HCP Targeting Analysis", sub: "Commercial" },
                    ]}
                />
            </div>
        </div>
    )
}
