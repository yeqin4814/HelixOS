"use client"

import { useState, useMemo } from "react"
import { FacetedFilter } from "@/components/domain/faceted-filter"
import { UseCaseCard } from "@/components/domain/marketplace/use-case-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Search, Filter, Library, Trophy, BarChart3, TrendingUp } from "lucide-react"
import { MOCK_USE_CASES, CATEGORY_METADATA } from "@/lib/marketplace/use-case-data"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"

export default function UseCasesPage() {
    const { showToast } = useToast()
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

    const filteredUseCases = useMemo(() => {
        return MOCK_USE_CASES.filter(uc => {
            const matchesSearch = uc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                uc.description.toLowerCase().includes(searchQuery.toLowerCase())
            const matchesCategory = !selectedCategory || uc.category === selectedCategory
            return matchesSearch && matchesCategory
        })
    }, [searchQuery, selectedCategory])

    const stats = useMemo(() => {
        const totalVolume = MOCK_USE_CASES.reduce((sum, uc) => sum + uc.volume, 0)
        const topRanked = MOCK_USE_CASES.filter(uc => uc.rank === 1).length
        return { totalVolume, topRanked }
    }, [])

    return (
        <div className="flex flex-col gap-6 pt-4 w-full">
            {/* Header section with Stats */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-8 rounded-3xl border border-border shadow-sm">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Library className="h-4 w-4 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold text-[#1E293B]">Analytics Use Cases</h1>
                    </div>
                    <p className="text-muted-foreground text-sm">Discover top-ranked analytics patterns and high-impact data implementations across the organization.</p>
                </div>

                <div className="flex items-center gap-8">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Aggregate Volume</span>
                        <div className="flex items-center gap-2 mt-1">
                            <TrendingUp className="h-4 w-4 text-emerald-500" />
                            <span className="text-2xl font-black text-[#1E293B]">{stats.totalVolume.toLocaleString()}</span>
                            <span className="text-[10px] text-muted-foreground">Projects</span>
                        </div>
                    </div>
                    <div className="w-px h-10 bg-border" />
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Top Ranked</span>
                        <div className="flex items-center gap-2 mt-1">
                            <Trophy className="h-4 w-4 text-amber-500" />
                            <span className="text-2xl font-black text-[#1E293B]">{stats.topRanked}</span>
                            <span className="text-[10px] text-muted-foreground">Patterns</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden">
                {/* Sidebar Filters */}
                <aside className="w-72 flex-shrink-0 overflow-y-auto pr-4 border-r border-border hidden md:block">
                    <div className="space-y-8">
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                                    <Filter className="h-3 w-3" />
                                    Taxonomy
                                </h3>
                                {selectedCategory && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 text-[10px] text-primary hover:text-primary/80 px-2"
                                        onClick={() => setSelectedCategory(null)}
                                    >
                                        Clear All
                                    </Button>
                                )}
                            </div>
                            <Separator className="opacity-50" />
                            <div className="space-y-1.5 px-1">
                                {Object.keys(CATEGORY_METADATA).map((cat) => {
                                    const meta = CATEGORY_METADATA[cat]
                                    const Icon = meta.icon
                                    const count = MOCK_USE_CASES.filter(uc => uc.category === cat).length
                                    const isSelected = selectedCategory === cat

                                    return (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(isSelected ? null : cat)}
                                            className={cn(
                                                "w-full flex items-center justify-between p-2.5 rounded-xl transition-all text-left group",
                                                isSelected
                                                    ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                                                    : "hover:bg-slate-100 text-slate-600 border border-transparent"
                                            )}
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className={cn(
                                                    "flex h-8 w-8 min-w-[32px] items-center justify-center rounded-lg border",
                                                    isSelected ? "bg-white border-primary/20" : "bg-slate-50 border-slate-200"
                                                )}>
                                                    <Icon className={cn("h-4 w-4", meta.color)} />
                                                </div>
                                                <span className="text-sm font-semibold truncate">{cat}</span>
                                            </div>
                                            <span className={cn(
                                                "text-[10px] font-bold px-1.5 py-0.5 rounded-md",
                                                isSelected ? "bg-primary text-white" : "bg-slate-200 text-slate-500 group-hover:bg-slate-300"
                                            )}>
                                                {count}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </section>

                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                            <div className="flex items-center gap-2 text-slate-800">
                                <BarChart3 className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-wider">Need a New Pattern?</span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed italic">
                                "Suggest or request a new analytics use case pattern extracted from your recent access requests."
                            </p>
                            <Button size="sm" variant="outline" className="w-full text-[10px] font-bold h-8 border-slate-300" onClick={() => showToast({ title: "Propose Use Case", description: "Opening the use case pattern submission form...", type: "info" })}>
                                Propose Use Case
                            </Button>
                        </div>
                    </div>
                </aside>

                {/* Main Results Container */}
                <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                    {/* Search bar */}
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search use cases, methodologies, or outcomes…"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-12 h-12 rounded-2xl border-border bg-white shadow-sm focus-visible:ring-primary/20"
                            />
                        </div>
                        <Button variant="outline" className="h-12 rounded-2xl px-6 gap-2 border-border bg-white shadow-sm hover:bg-slate-50" onClick={() => showToast({ title: "Sorted", description: "Use cases sorted by aggregate volume impact.", type: "success" })}>
                            <BarChart3 className="h-4 w-4" />
                            Sort By Impact
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto pb-6">
                        {filteredUseCases.length > 0 ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                                {filteredUseCases.map((uc) => (
                                    <UseCaseCard key={uc.id} useCase={uc} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                                    <Search className="h-8 w-8 text-slate-300" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[#1E293B] font-bold">No use cases found</p>
                                    <p className="text-sm text-muted-foreground">Try adjusting your filters or search query.</p>
                                </div>
                                <Button variant="link" onClick={() => { setSearchQuery(""); setSelectedCategory(null); }}>
                                    Reset all filters
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
