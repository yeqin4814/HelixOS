"use client"

import { useState } from "react"
import {
    BookOpen,
    Plus,
    Search,
    Tag,
    Copy,
    ExternalLink,
    CheckCircle2,
    Clock,
    AlertTriangle,
    FileCode,
    Hash,
    Beaker
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { PageHeader } from "@/components/atomic/page-header"

interface Variable {
    id: string
    name: string
    description: string
    category: string
    dataType: "continuous" | "categorical" | "binary" | "date"
    codeType: string
    status: "approved" | "review" | "experimental"
    usageCount: number
    source: string
}

const mockVariables: Variable[] = [
    {
        id: "VAR-HBA1C",
        name: "HbA1c Value",
        description: "Glycated hemoglobin measurement within 90 days of index",
        category: "Lab Values",
        dataType: "continuous",
        codeType: "LOINC: 4548-4",
        status: "approved",
        usageCount: 82,
        source: "OMOP Measurement"
    },
    {
        id: "VAR-BMI",
        name: "Body Mass Index",
        description: "Most recent BMI calculation from height and weight measurements",
        category: "Vitals",
        dataType: "continuous",
        codeType: "LOINC: 39156-5",
        status: "approved",
        usageCount: 94,
        source: "OMOP Measurement"
    },
    {
        id: "VAR-CVEV",
        name: "CV Event Composite",
        description: "Composite of MI, stroke, CV death within observation period",
        category: "Outcomes",
        dataType: "binary",
        codeType: "Custom Logic",
        status: "approved",
        usageCount: 56,
        source: "Derived"
    },
    {
        id: "VAR-EGFR",
        name: "eGFR (CKD-EPI)",
        description: "Estimated GFR using CKD-EPI equation",
        category: "Lab Values",
        dataType: "continuous",
        codeType: "LOINC: 62238-1",
        status: "approved",
        usageCount: 43,
        source: "OMOP Measurement"
    },
    {
        id: "VAR-LOT",
        name: "Line of Therapy",
        description: "Oncology line of therapy classification based on treatment sequences",
        category: "Treatment",
        dataType: "categorical",
        codeType: "Custom Logic",
        status: "review",
        usageCount: 21,
        source: "Derived"
    },
    {
        id: "VAR-PERSIST",
        name: "Treatment Persistence",
        description: "Days on continuous therapy with ≤30 day gaps allowed",
        category: "Adherence",
        dataType: "continuous",
        codeType: "Custom Logic",
        status: "experimental",
        usageCount: 8,
        source: "Derived"
    },
]

const statusConfig = {
    approved: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Approved" },
    review: { icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10", label: "Under Review" },
    experimental: { icon: Beaker, color: "text-purple-600", bg: "bg-purple-500/10", label: "Experimental" },
}

const dataTypeConfig = {
    continuous: { icon: Hash, color: "text-blue-600" },
    categorical: { icon: Tag, color: "text-emerald-600" },
    binary: { icon: CheckCircle2, color: "text-amber-600" },
    date: { icon: Clock, color: "text-purple-600" },
}

function VariableRow({ variable, onCopy, onViewCode }: { variable: Variable, onCopy: (v: Variable) => void, onViewCode: (v: Variable) => void }) {
    const { icon: StatusIcon, color, bg, label } = statusConfig[variable.status]
    const { icon: TypeIcon, color: typeColor } = dataTypeConfig[variable.dataType]

    return (
        <div className="grid grid-cols-12 gap-4 items-center p-4 border-b border-border hover:bg-muted/30 transition-colors cursor-pointer group">
            {/* Name & Description */}
            <div className="col-span-4">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <BookOpen className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{variable.name}</h4>
                        <p className="text-xs text-muted-foreground truncate max-w-xs">{variable.description}</p>
                    </div>
                </div>
            </div>

            {/* Category */}
            <div className="col-span-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">
                    {variable.category}
                </span>
            </div>

            {/* Data Type */}
            <div className="col-span-1">
                <div className="flex items-center gap-1">
                    <TypeIcon className={cn("h-4 w-4", typeColor)} />
                    <span className="text-xs text-muted-foreground capitalize">{variable.dataType}</span>
                </div>
            </div>

            {/* Code Type */}
            <div className="col-span-2 text-xs font-mono text-muted-foreground truncate">
                {variable.codeType}
            </div>

            {/* Status */}
            <div className="col-span-2">
                <div className={cn("inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", bg, color)}>
                    <StatusIcon className="h-3 w-3" />
                    {label}
                </div>
            </div>

            {/* Actions */}
            <div className="col-span-1 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); onCopy(variable); }}>
                    <Copy className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); onViewCode(variable); }}>
                    <FileCode className="h-3 w-3" />
                </Button>
            </div>
        </div>
    )
}

export default function VariableLibraryPage() {
    const feedback = useFeedback()
    const [searchQuery, setSearchQuery] = useState("")
    const [categoryFilter, setCategoryFilter] = useState<string>("all")

    const categories = [...new Set(mockVariables.map(v => v.category))]

    const filteredVariables = mockVariables.filter(variable => {
        const matchesSearch = variable.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            variable.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            variable.codeType.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = categoryFilter === "all" || variable.category === categoryFilter
        return matchesSearch && matchesCategory
    })

    return (
        <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-20">
            <div className="w-full space-y-6">
                <PageHeader
                    title="Evidence Center"
                    secondaryTitle="/ Variable Library"
                    description="Standardized outcome measures and covariates for RWE studies"
                    icon={BookOpen}
                    size="compact"
                >
                    <Button className="gap-2" onClick={() => feedback.setLoading("Opening variable creation workspace...")}>
                        <Plus className="h-4 w-4" />
                        New Variable
                    </Button>
                    <InlineStatus feedback={feedback.feedback} />
                </PageHeader>

                {/* Filters */}
                <div className="flex items-center gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search variables…"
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

                {/* Table */}
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 items-center px-4 py-3 border-b border-border bg-muted/50 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        <div className="col-span-4">Variable</div>
                        <div className="col-span-2">Category</div>
                        <div className="col-span-1">Type</div>
                        <div className="col-span-2">Code</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-1"></div>
                    </div>

                    {/* Table Body */}
                    {filteredVariables.map(variable => (
                        <VariableRow
                            key={variable.id}
                            variable={variable}
                            onCopy={() => feedback.setSuccess(`Copied: ${variable.id} copied to clipboard.`)}
                            onViewCode={() => feedback.setLoading(`Code Implementation: Loading logic for ${variable.name}...`)}
                        />
                    ))}

                    {filteredVariables.length === 0 && (
                        <div className="p-12 text-center text-muted-foreground">
                            No variables found matching your criteria.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
