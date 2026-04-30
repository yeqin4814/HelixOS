"use client"

import { useEffect, useState } from "react"
import {
    Plus,
    Search,
    MoreHorizontal,
    Clock,
    Activity,
    CheckCircle2,
    AlertCircle,
    Users,
    ArrowUpDown,
    LayoutDashboard,
    ChevronRight
} from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import { useActivityStore } from "@/lib/stores/activity-store"
import { fetchSavedWorkflowStudiesAsync, SavedWorkflowStudy } from "@helix/evidence-center"
import { useAuth } from "@/components/auth-context"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/atomic/table"
import { PageHeader } from "@/components/atomic/page-header"

interface Study {
    id: string
    title: string
    status: "draft" | "active" | "review" | "completed"
    studyType: "Regulatory" | "Payer" | "Medical" | "General" | "MedTech"
    phase: string
    owner: string
    population: string
    updated: string
    created: string
    objective?: string
    source?: "mock" | "workflow"
}

type SortField = "title" | "updated"
type SortDirection = "asc" | "desc"
type AriaSortValue = "none" | "ascending" | "descending"

const mockStudies: Study[] = [
    {
        id: "STU-001",
        title: "GLP-1 Comparative Effectiveness in T2D",
        status: "active",
        studyType: "Payer",
        phase: "Cohort Definition",
        owner: "Dr. Sarah Chen",
        population: "T2D, BMI ≥ 30",
        updated: "2 hours ago",
        created: "Jan 15, 2026"
    },
    {
        id: "STU-002",
        title: "SGLT2i Cardiovascular Outcomes",
        status: "review",
        studyType: "Regulatory",
        phase: "Pending Approval",
        owner: "Dr. Michael Park",
        population: "T2D with CVD history",
        updated: "1 day ago",
        created: "Jan 10, 2026"
    },
    {
        id: "STU-003",
        title: "Biologic Switch Patterns in RA",
        status: "draft",
        studyType: "Medical",
        phase: "Protocol Design",
        owner: "Dr. Emily Wong",
        population: "RA, prior biologic failure",
        updated: "3 days ago",
        created: "Jan 8, 2026"
    },
    {
        id: "STU-004",
        title: "Oncology LoT Progression Analysis",
        status: "active",
        studyType: "Regulatory",
        phase: "Analysis Running",
        owner: "Dr. James Liu",
        population: "NSCLC Stage IIIB-IV",
        updated: "5 hours ago",
        created: "Dec 28, 2025"
    },
    {
        id: "STU-005",
        title: "JAK Inhibitor Safety Surveillance",
        status: "completed",
        studyType: "General",
        phase: "Report Generated",
        owner: "Dr. Anna Schmidt",
        population: "RA, prior TNFi failure",
        updated: "1 week ago",
        created: "Dec 1, 2025"
    },
    {
        id: "STU-MT-001",
        title: "CRM Lead Reliability: Longitudinal Analysis",
        status: "active",
        studyType: "Medical",
        phase: "Signal Processing",
        owner: "MedTech Agent",
        population: "Class III Pacemaker Recipients",
        updated: "10 mins ago",
        created: "Mar 20, 2026",
        objective: "Correlate lead impedance drifts with patient activity flux"
    },
    {
        id: "STU-MT-002",
        title: "Pulse-G Stroke Detection Accuracy",
        status: "completed",
        studyType: "Regulatory",
        phase: "CER Finalized",
        owner: "MedTech Agent",
        population: "AFib detected via wearable",
        updated: "2 days ago",
        created: "Feb 10, 2026",
        objective: "Validate PPG waveform fidelity against clinical ECG gold standard"
    },
]

const statusConfig = {
    draft: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted", label: "Draft" },
    active: { icon: Activity, color: "text-blue-600", bg: "bg-blue-500/10", label: "Active" },
    review: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-500/10", label: "Under Review" },
    completed: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Completed" },
}

function StudyRow({
    study,
    highlighted,
    onOpen
}: {
    study: Study
    highlighted?: boolean
    onOpen?: (study: Study) => void
}) {
    const [isExpanded, setIsExpanded] = useState(false)
    const { icon: StatusIcon, color, bg } = statusConfig[study.status]
    const { addActivity } = useActivityStore()
    const canOpen = study.source === "workflow" && Boolean(onOpen)
    const openStudy = () => onOpen?.(study)

    return (
        <>
            <TableRow
                data-testid={`study-row-${study.id}`}
                onClick={() => setIsExpanded(!isExpanded)}
                className={cn(
                    "group transition-colors",
                    canOpen && "hover:bg-muted/30 cursor-pointer",
                    highlighted && "bg-indigo-50/70 ring-1 ring-indigo-200",
                    isExpanded && "bg-muted/20"
                )}
            >
                <TableCell className="w-[86px]">
                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", bg)}>
                        <StatusIcon className={cn("h-4 w-4", color)} />
                    </div>
                </TableCell>

                <TableCell className="max-w-[360px]">
                    <div className="flex flex-col">
                        <button
                            type="button"
                            data-testid={`study-title-${study.id}`}
                            onClick={(event) => {
                                event.stopPropagation()
                                openStudy()
                            }}
                            disabled={!canOpen}
                            className={cn(
                                "text-sm font-semibold text-left text-foreground truncate max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-sm",
                                canOpen ? "group-hover:text-primary transition-colors cursor-pointer" : "cursor-default"
                            )}
                        >
                            {study.title}
                        </button>
                        <p className="text-xs text-muted-foreground">{study.id} • {study.phase}</p>
                    </div>
                </TableCell>

                <TableCell className="w-[160px] text-sm text-muted-foreground">
                    Updated {study.updated}
                </TableCell>

                <TableCell className="w-[72px] text-right">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={cn("h-8 w-8 transition-transform", isExpanded && "rotate-180")}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </TableCell>
            </TableRow>
            
            {isExpanded && (
                <TableRow className="bg-muted/5 border-t-0">
                    <TableCell colSpan={4} className="p-0">
                        <div className="px-6 py-4 grid grid-cols-3 gap-8 animate-in fade-in slide-in-from-top-1 duration-200">
                            <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Study Type</span>
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center rounded-md border border-border bg-muted/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {study.studyType}
                                    </span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Population</span>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Users className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{study.population}</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Owner</span>
                                <p className="text-sm text-muted-foreground">{study.owner}</p>
                            </div>
                            {study.objective && (
                                <div className="col-span-3 space-y-1 pt-2 border-t border-border/40">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">Objective</span>
                                    <p className="text-xs text-muted-foreground leading-relaxed italic">"{study.objective}"</p>
                                </div>
                            )}
                            <div className="col-span-3 flex justify-end gap-2 pt-2">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="h-8 text-xs"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        addActivity({ title: "Study Actions", description: `Opening actions menu for ${study.id}`, type: "info" });
                                    }}
                                >
                                    <MoreHorizontal className="h-4 w-4 mr-2" />
                                    Actions
                                </Button>
                                <Button 
                                    size="sm" 
                                    className="h-8 text-xs bg-primary text-white"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        openStudy();
                                    }}
                                    disabled={!canOpen}
                                >
                                    View Protocol
                                </Button>
                            </div>
                        </div>
                    </TableCell>
                </TableRow>
            )}
        </>
    )
}

function formatRelativeDate(isoString: string): string {
    const timestamp = Date.parse(isoString)
    if (Number.isNaN(timestamp)) return "just now"
    const diffMs = Date.now() - timestamp
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    if (diffMinutes < 1) return "just now"
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`
}

function mapSavedWorkflowStudy(study: SavedWorkflowStudy): Study {
    const studyTypeMap: Record<SavedWorkflowStudy["stakeholderMode"], Study["studyType"]> = {
        regulator: "Regulatory",
        payer: "Payer",
        hcp: "Medical",
        guideline: "Medical",
        general: "General",
    }

    return {
        id: study.id,
        title: study.title,
        status: "draft",
        studyType: studyTypeMap[study.stakeholderMode],
        phase: study.phase,
        owner: study.owner,
        population: study.population,
        updated: formatRelativeDate(study.updatedAt),
        created: new Date(study.createdAt).toLocaleDateString(),
        objective: study.studyObjective,
        source: "workflow",
    }
}

function relativeLabelToMinutes(value: string): number | null {
    const lower = value.toLowerCase().trim()
    if (lower === "just now") return 0
    const match = lower.match(/^(\d+)\s+(minute|minutes|hour|hours|day|days|week|weeks)\s+ago$/)
    if (!match) return null
    const amount = Number(match[1])
    const unit = match[2]
    if (unit.startsWith("minute")) return amount
    if (unit.startsWith("hour")) return amount * 60
    if (unit.startsWith("day")) return amount * 60 * 24
    return amount * 60 * 24 * 7
}

export default function StudiesPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<string>("all")
    const [workflowStudies, setWorkflowStudies] = useState<Study[]>([])
    const [highlightedStudyId, setHighlightedStudyId] = useState<string | null>(null)
    const [sortField, setSortField] = useState<SortField>("updated")
    const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
    const { isMedTechUser } = useAuth()
    const isMedTech = isMedTechUser

    useEffect(() => {
        const loadStudies = async () => {
            const studies = await fetchSavedWorkflowStudiesAsync()
            setWorkflowStudies(studies.map(mapSavedWorkflowStudy))
        }
        loadStudies()
    }, [])

    useEffect(() => {
        const highlighted = searchParams.get("highlight")
        if (highlighted) {
            setHighlightedStudyId(highlighted)
        }
    }, [searchParams])

    const allStudies = [...workflowStudies, ...mockStudies]

    const filteredStudies = allStudies.filter(study => {
        const matchesSearch = study.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            study.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (study.objective || "").toLowerCase().includes(searchQuery.toLowerCase())
        const matchesStatus = statusFilter === "all" || study.status === statusFilter
        return matchesSearch && matchesStatus
    }).sort((a, b) => {
        if (sortField === "title") {
            const comparison = a.title.localeCompare(b.title)
            return sortDirection === "asc" ? comparison : -comparison
        }
        const timeA = Date.parse(a.updated)
        const timeB = Date.parse(b.updated)
        if (!Number.isNaN(timeA) && !Number.isNaN(timeB)) {
            const comparison = timeA - timeB
            return sortDirection === "asc" ? comparison : -comparison
        }
        const relativeA = relativeLabelToMinutes(a.updated)
        const relativeB = relativeLabelToMinutes(b.updated)
        if (relativeA !== null && relativeB !== null) {
            const comparison = relativeA - relativeB
            return sortDirection === "asc" ? comparison : -comparison
        }
        const comparison = a.updated.toLowerCase().localeCompare(b.updated.toLowerCase())
        return sortDirection === "asc" ? comparison : -comparison
    })

    const toggleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection((previous) => (previous === "asc" ? "desc" : "asc"))
            return
        }
        setSortField(field)
        setSortDirection(field === "title" ? "asc" : "desc")
    }

    const getAriaSort = (field: SortField): AriaSortValue => {
        if (sortField !== field) return "none"
        return sortDirection === "asc" ? "ascending" : "descending"
    }

    const getSortAnnouncement = (field: SortField): string => {
        const current = getAriaSort(field)
        if (current === "none") {
            return "Not currently sorted. Activate to sort ascending."
        }
        if (current === "ascending") {
            return "Sorted ascending. Activate to sort descending."
        }
        return "Sorted descending. Activate to sort ascending."
    }

    return (
        <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-20">
            <div className="w-full space-y-6">
                {/* Header */}
                <PageHeader
                    title="Evidence Center"
                    secondaryTitle={isMedTech ? "/ Evidence" : "/ Studies"}
                    description={isMedTech 
                        ? "Longitudinal evidence and post-market clinical follow-up research" 
                        : "Manage your RWE study protocols and analyses"}
                    icon={LayoutDashboard}
                    size="compact"
                >
                    <Link href="/evidence-center/studies/new">
                        <Button className="gap-2">
                            <Plus className="h-4 w-4" />
                            New Study
                        </Button>
                    </Link>
                </PageHeader>

                {/* Filters */}
                <div className="flex items-center gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search studies…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        {Object.entries(statusConfig).map(([key, config]) => (
                            <Button
                                key={key}
                                variant={statusFilter === key ? "default" : "outline"}
                                size="sm"
                                onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
                                className="gap-2"
                            >
                                <config.icon className="h-3 w-3" />
                                {config.label}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <Table>
                        <TableHeader className="bg-muted/50">
                            <TableRow>
                                <TableHead className="w-[86px] text-xs uppercase tracking-wider text-muted-foreground">Status</TableHead>
                                <TableHead
                                    aria-sort={getAriaSort("title")}
                                    className="text-xs uppercase tracking-wider text-muted-foreground"
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleSort("title")}
                                        className="flex items-center gap-1 hover:text-foreground text-left"
                                    >
                                        Title <ArrowUpDown className="h-3 w-3" />
                                        <span className="sr-only">{getSortAnnouncement("title")}</span>
                                    </button>
                                </TableHead>
                                <TableHead
                                    aria-sort={getAriaSort("updated")}
                                    className="w-[160px] text-xs uppercase tracking-wider text-muted-foreground"
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleSort("updated")}
                                        className="flex items-center gap-1 hover:text-foreground text-left"
                                    >
                                        Updated <ArrowUpDown className="h-3 w-3" />
                                        <span className="sr-only">{getSortAnnouncement("updated")}</span>
                                    </button>
                                </TableHead>
                                <TableHead className="w-[72px] text-xs uppercase tracking-wider text-muted-foreground" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudies.map(study => (
                                <StudyRow
                                    key={study.id}
                                    study={study}
                                    highlighted={highlightedStudyId === study.id}
                                    onOpen={(selectedStudy) => {
                                        if (selectedStudy.source === "workflow") {
                                            router.push(`/evidence-center/studies/new?studyId=${encodeURIComponent(selectedStudy.id)}&source=workflow`)
                                        }
                                    }}
                                />
                            ))}
                        </TableBody>
                    </Table>

                    {filteredStudies.length === 0 && (
                        <div className="p-12 text-center text-muted-foreground">
                            No studies found matching your criteria.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
