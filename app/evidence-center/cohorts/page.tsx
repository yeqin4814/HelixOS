"use client"

import { useState } from "react"
import {
    Library,
    Plus,
    Search,
    Users,
    Tag,
    Copy,
    ExternalLink,
    MoreHorizontal,
    CheckCircle2,
    Clock,
    Star,
    Filter
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/atomic/page-header"
import { useActivityStore } from "@/lib/stores/activity-store"

interface Cohort {
    id: string
    name: string
    description: string
    category: string
    patients: string
    status: "validated" | "draft" | "deprecated"
    usageCount: number
    lastUsed: string
    tags: string[]
}

const mockCohorts: Cohort[] = [
    {
        id: "COH-T2D-001",
        name: "T2D Adult Population",
        description: "Type 2 diabetes patients ≥18 years with HbA1c ≥7.0% and no prior insulin use",
        category: "Diabetes",
        patients: "1.2M",
        status: "validated",
        usageCount: 47,
        lastUsed: "2 hours ago",
        tags: ["T2D", "Adult", "Treatment-naive"]
    },
    {
        id: "COH-CVD-002",
        name: "High CV Risk Population",
        description: "Patients with history of MI, stroke, or PAD within past 3 years",
        category: "Cardiovascular",
        patients: "856K",
        status: "validated",
        usageCount: 32,
        lastUsed: "1 day ago",
        tags: ["CV Risk", "Secondary Prevention"]
    },
    {
        id: "COH-RA-003",
        name: "RA Biologic-Naive",
        description: "Rheumatoid arthritis patients with no prior biologic DMARD exposure",
        category: "Immunology",
        patients: "234K",
        status: "validated",
        usageCount: 18,
        lastUsed: "3 days ago",
        tags: ["RA", "Biologic-naive", "DMARD"]
    },
    {
        id: "COH-ONC-004",
        name: "NSCLC 1L Treatment",
        description: "Advanced NSCLC patients initiating first-line systemic therapy",
        category: "Oncology",
        patients: "89K",
        status: "draft",
        usageCount: 5,
        lastUsed: "1 week ago",
        tags: ["NSCLC", "1L", "Advanced"]
    },
    {
        id: "COH-GLP1-005",
        name: "GLP-1 Initiators",
        description: "Patients starting GLP-1 RA therapy with BMI ≥30 or ≥27 with comorbidity",
        category: "Obesity/Diabetes",
        patients: "567K",
        status: "validated",
        usageCount: 29,
        lastUsed: "5 hours ago",
        tags: ["GLP-1", "Obesity", "T2D"]
    },
]

const statusConfig = {
    validated: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Validated" },
    draft: { icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10", label: "Draft" },
    deprecated: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted", label: "Deprecated" },
}

function CohortCard({ cohort }: { cohort: Cohort }) {
    const { icon: StatusIcon, color, bg, label } = statusConfig[cohort.status]

    return (
        <div className="group relative rounded-xl border border-border bg-card p-5 hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer">
            {/* Status Badge */}
            <div className={cn("absolute top-4 right-4 inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", bg, color)}>
                <StatusIcon className="h-3 w-3" />
                {label}
            </div>

            {/* Header */}
            <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Library className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{cohort.id}</span>
                </div>
                <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">{cohort.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{cohort.description}</p>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 mb-4 text-sm">
                <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span className="font-medium text-foreground">{cohort.patients}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                    <Star className="h-4 w-4" />
                    <span>{cohort.usageCount} uses</span>
                </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
                {cohort.tags.map(tag => (
                    <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium">
                        {tag}
                    </span>
                ))}
            </div>

            {/* Hover Actions */}
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="sm" variant="secondary" className="gap-1 h-7 text-xs">
                    <Copy className="h-3 w-3" /> Clone
                </Button>
                <Button size="sm" variant="default" className="gap-1 h-7 text-xs">
                    <ExternalLink className="h-3 w-3" /> Use
                </Button>
            </div>
        </div>
    )
}

export default function CohortLibraryPage() {
    const { addActivity } = useActivityStore()
    const [searchQuery, setSearchQuery] = useState("")
    const [categoryFilter, setCategoryFilter] = useState<string>("all")

    const categories = [...new Set(mockCohorts.map(c => c.category))]

    const filteredCohorts = mockCohorts.filter(cohort => {
        const matchesSearch = cohort.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cohort.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cohort.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
        const matchesCategory = categoryFilter === "all" || cohort.category === categoryFilter
        return matchesSearch && matchesCategory
    })

    return (
        <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-20">
            <div className="w-full space-y-6">
                <PageHeader
                    title="Evidence Center"
                    secondaryTitle="/ Cohort Library"
                    description="Standardized patient cohort definitions and inclusion/exclusion criteria"
                    icon={Library}
                    size="compact"
                >
                    <Button 
                        className="gap-2"
                        onClick={() => addActivity({
                            title: "Cohort Builder",
                            description: "Initializing the agentic cohort definition environment...",
                            type: "info"
                        })}
                    >
                        <Plus className="h-4 w-4" />
                        New Cohort
                    </Button>
                </PageHeader>

                {/* Filters */}
                <div className="flex items-center gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search cohorts…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant={categoryFilter === "all" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCategoryFilter("all")}
                        >
                            All
                        </Button>
                        {categories.map(category => (
                            <Button
                                key={category}
                                variant={categoryFilter === category ? "default" : "outline"}
                                size="sm"
                                onClick={() => setCategoryFilter(category)}
                            >
                                {category}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCohorts.map(cohort => (
                        <CohortCard key={cohort.id} cohort={cohort} />
                    ))}
                </div>

                {filteredCohorts.length === 0 && (
                    <div className="p-12 text-center text-muted-foreground rounded-xl border border-dashed border-border">
                        No cohorts found matching your criteria.
                    </div>
                )}
            </div>
        </div>
    )
}
