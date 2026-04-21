"use client"

import React, { useMemo } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { PolicyCard } from "@/components/features/policies/policy-card"
import { MOCK_POLICIES } from "@/lib/domain/policies/mock"
import { PageHeader } from "@/components/atomic/page-header"
import { ShieldCheck, Filter, Download, X, Plus, Activity, Search } from "lucide-react"
import { useToast } from "@/components/atomic/toast"

export default function PoliciesPage() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const { showToast } = useToast()

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get("search") as string
        const params = new URLSearchParams(searchParams.toString())
        if (query) {
            params.set("q", query)
        } else {
            params.delete("q")
        }
        router.push(`/policies?${params.toString()}`)
    }

    // Get filter values from URL
    const activeCategory = searchParams.get("category")
    const activeStatus = searchParams.get("status")
    const searchQuery = searchParams.get("q")?.toLowerCase() || ""

    // Filter Logic
    const filteredPolicies = useMemo(() => {
        return MOCK_POLICIES.filter(policy => {
            const matchesCategory = !activeCategory || policy.category === activeCategory
            const matchesStatus = !activeStatus || policy.status === activeStatus
            const matchesSearch = !searchQuery ||
                policy.title.toLowerCase().includes(searchQuery) ||
                policy.description.toLowerCase().includes(searchQuery)

            return matchesCategory && matchesStatus && matchesSearch
        })
    }, [activeCategory, activeStatus, searchQuery])

    const clearFilters = () => {
        router.push("/policies")
    }

    return (
        <div className="space-y-6 pt-4 px-8 animate-in fade-in duration-700">
            <PageHeader
                title="Policy"
                secondaryTitle="Center"
                description="HIPAA, GxP and clinical governance guardrails for agentic workflows."
                badge="Governance Lock"
                badgeVariant="indigo"
                icon={ShieldCheck}
            >
                <div className="flex flex-wrap items-center justify-end gap-3">
                    <form onSubmit={handleSearch} className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <input
                            name="search"
                            type="text"
                            autoComplete="off"
                            defaultValue={searchParams.get("q") || ""}
                            placeholder="Search library…"
                            className="h-9 w-64 pl-9 pr-4 rounded-xl border border-border bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner"
                        />
                    </form>
                    <div className="h-6 w-px bg-border mx-1" />
                    {(activeCategory || activeStatus || searchQuery) && (
                        <button
                            onClick={clearFilters}
                            className="h-9 px-4 rounded-xl border border-destructive/20 bg-destructive/5 text-destructive text-xs font-black flex items-center gap-2 hover:bg-destructive/10 transition-all active:scale-95"
                        >
                            <X className="h-3.5 w-3.5" />
                            Clear Filters
                        </button>
                    )}
                    <button
                        onClick={() => showToast({
                            title: "Organization Sort",
                            description: "Policy sorting updated to 'Newest First'.",
                            type: "info"
                        })}
                        className="h-9 px-4 rounded-xl border border-border bg-card text-xs font-black flex items-center gap-2 hover:bg-accent transition-all active:scale-95"
                    >
                        <Filter className="h-3.5 w-3.5" />
                        Sort: Newest
                    </button>
                    <button
                        onClick={() => showToast({
                            title: "Audit Export",
                            description: "Generating Immutable Policy Audit Log (PDF). Your download will start shortly.",
                            type: "success"
                        })}
                        className="h-9 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-black flex items-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Export Audit Log
                    </button>
                </div>
            </PageHeader>

            {/* Statistics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-primary/[0.03] border border-primary/10 transition-all duration-500 hover:bg-primary/[0.05]">
                <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Enforcement</p>
                    <p className="text-xl font-heading font-bold text-foreground">87%</p>
                </div>
                <div className="space-y-1 border-l border-primary/10 pl-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Automated Rules</p>
                    <p className="text-xl font-heading font-bold text-success">22</p>
                </div>
                <div className="space-y-1 border-l border-primary/10 pl-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pending Review</p>
                    <p className="text-xl font-heading font-bold text-yellow-500">04</p>
                </div>
                <div className="space-y-1 border-l border-primary/10 pl-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Policy Drift</p>
                    <p className="text-xl font-heading font-bold text-foreground">Minimal</p>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 min-h-[400px]">
                {filteredPolicies.length > 0 ? (
                    filteredPolicies.map((policy, idx) => (
                        <PolicyCard key={policy.id} policy={policy} index={idx} />
                    ))
                ) : (
                    <div className="col-span-full flex flex-col items-center justify-center p-20 border-2 border-dashed border-border rounded-2xl bg-muted/30">
                        <ShieldCheck className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <h3 className="text-lg font-bold text-muted-foreground">No policies found</h3>
                        <p className="text-sm text-muted-foreground/60 mb-6">Adjust your filters or search query to find what you&apos;re looking for.</p>
                        <button
                            onClick={clearFilters}
                            className="px-6 py-2 rounded-full bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-all"
                        >
                            Reset Explorer
                        </button>
                    </div>
                )}

                {/* Add New Placeholder only when not filtered */}
                {!activeCategory && !activeStatus && !searchQuery && (
                    <button
                        onClick={() => showToast({
                            title: "Policy Workbench",
                            description: "Opening Policy Proposal wizard...",
                            type: "info"
                        })}
                        className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-border bg-card/30 text-muted-foreground hover:border-primary/50 hover:text-primary transition-all group min-h-[180px]"
                    >
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                            <Plus className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-widest leading-none">Propose New Policy</span>
                    </button>
                )}
            </div>
        </div>
    )
}


