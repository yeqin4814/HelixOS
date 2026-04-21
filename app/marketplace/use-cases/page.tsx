"use client"

import { useState, useMemo } from "react"
import { FacetedFilter } from "@/components/features/faceted-filter"
import { UseCaseCard } from "@/components/features/marketplace/use-case-card"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Separator } from "@/components/atomic/separator"
import { Search, Filter, Library, Trophy, BarChart3, TrendingUp } from "lucide-react"
import { MOCK_USE_CASES, CATEGORY_METADATA } from "@/lib/marketplace/use-case-data"
import { cn } from "@/lib/utils"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

export default function UseCasesPage() {
    const feedback = useFeedback()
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
        <div className="flex flex-col gap-10 w-full tabular-nums pb-20 relative">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full -z-10" />

            {/* Header section with Stats */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 glass p-8 rounded-3xl border border-border/50 dark:border-white/5 shadow-premium overflow-hidden relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10 space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/10">
                            <Library className="h-4 w-4 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground">Analytics Use Cases</h1>
                    </div>
                    <p className="text-muted-foreground text-sm font-medium">Discover top-ranked analytics patterns and high-impact data implementations across the organization.</p>
                </div>

                <div className="relative z-10 flex items-center gap-8">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Aggregate Volume</span>
                        <div className="flex items-center gap-2 mt-1">
                            <TrendingUp className="h-4 w-4 text-success" />
                            <span className="text-2xl font-black text-foreground">{stats.totalVolume.toLocaleString()}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">Projects</span>
                        </div>
                    </div>
                    <div className="w-px h-10 bg-border/40" />
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Top Ranked</span>
                        <div className="flex items-center gap-2 mt-1">
                            <Trophy className="h-4 w-4 text-warning" />
                            <span className="text-2xl font-black text-foreground">{stats.topRanked}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">Patterns</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden">
                {/* Sidebar Filters */}
                <aside className="w-72 flex-shrink-0 overflow-y-auto pr-4 border-r border-border/50 dark:border-white/5 hidden md:block">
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

                        <div className="p-6 rounded-2xl bg-muted/30 border border-border/50 dark:border-white/5 space-y-3 relative overflow-hidden group shadow-sm transition-all hover:bg-muted/50">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative z-10 flex items-center gap-2 text-foreground">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                                    <BarChart3 className="h-4 w-4 text-primary" />
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-wider">New Pattern?</span>
                            </div>
                            <p className="relative z-10 text-[11px] text-muted-foreground/80 leading-relaxed italic font-medium">
                                "Suggest or request a new analytics use case pattern extracted from your recent access requests."
                            </p>
                            <Button size="sm" variant="outline" className="relative z-10 w-full text-[10px] font-bold h-9 border-border dark:border-white/10 rounded-xl bg-background/50 backdrop-blur-sm group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all active:scale-95 shadow-sm" onClick={() => feedback.setLoading("Opening the use case pattern submission form...")}>
                                Propose Use Case
                            </Button>
                            <InlineStatus feedback={feedback.feedback} />
                        </div>
                    </div>
                </aside>

                {/* Main Results Container */}
                <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                    {/* Search bar */}
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 group">
                            <div className="absolute inset-0 bg-primary/5 blur-xl group-focus-within:bg-primary/10 transition-colors rounded-2xl" />
                            <div className="relative flex h-14 items-center rounded-2xl border border-border glass focus-within:ring-4 focus-within:ring-primary/10 focus-within:border-primary transition-all pr-4 dark:border-white/5">
                                <Search className="ml-5 h-5 w-5 text-primary" />
                                <Input
                                    placeholder="Search use cases, methodologies, or outcomes…"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="flex-1 h-full bg-transparent border-0 px-4 text-sm font-bold tracking-tight focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/30 dark:text-white"
                                />
                            </div>
                        </div>
                        <Button variant="outline" className="h-14 rounded-2xl px-8 gap-3 border-border glass shadow-premium hover:bg-primary hover:text-white hover:border-primary transition-all font-bold text-xs uppercase tracking-[0.2em] active:scale-95 group dark:border-white/5" onClick={() => feedback.setSuccess("Use cases sorted by aggregate volume impact.")}>
                            <BarChart3 className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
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
                            <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 glass rounded-[40px] border border-border/50 dark:border-white/5">
                                <div className="h-20 w-20 rounded-[28px] bg-muted flex items-center justify-center border border-border dark:border-white/10 shadow-inner">
                                    <Search className="h-10 w-10 text-muted-foreground/20" />
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-xl font-black text-foreground uppercase tracking-tight italic">No matches found</p>
                                    <p className="text-sm text-muted-foreground/60 italic font-medium uppercase tracking-widest leading-relaxed">Adjust your refine parameters to discover more assets.</p>
                                </div>
                                <Button variant="outline" className="mt-8 rounded-xl h-11 px-8 font-bold uppercase tracking-widest text-[10px] border-primary/20 text-primary hover:bg-primary hover:text-white transition-all shadow-glow shadow-primary/5" onClick={() => { setSearchQuery(""); setSelectedCategory(null); }}>
                                    Clear All Parameters
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
