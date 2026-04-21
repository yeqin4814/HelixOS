"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Users, 
    Search, 
    Filter, 
    Plus, 
    MoreHorizontal, 
    ArrowUpRight,
    Users2,
    Database,
    Clock,
    Shield
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface Cohort {
    id: string
    name: string
    description: string
    patientCount: string
    source: string
    lastUpdated: string
    status: "Certified" | "Draft" | "Review"
    domain: string
}

const MOCK_COHORTS: Cohort[] = [
    {
        id: "C-001",
        name: "Adult NSCLC (Baseline)",
        description: "Treatment-naive adults with non-small cell lung cancer and at least 12 months baseline data.",
        patientCount: "142,502",
        source: "MarketScan",
        lastUpdated: "2026-03-15",
        status: "Certified",
        domain: "Oncology"
    },
    {
        id: "C-002",
        name: "Treatment Naive T2D",
        description: "Patients newly diagnosed with Type 2 Diabetes without prior glucose-lowering medication.",
        patientCount: "35,102",
        source: "Optum EHR",
        lastUpdated: "2026-03-20",
        status: "Certified",
        domain: "Endocrinology"
    },
    {
        id: "C-003",
        name: "RA Severe (Anti-TNF Exp.)",
        description: "Rheumatoid Arthritis patients with severe disease activity and prior anti-TNF exposure.",
        patientCount: "12,401",
        source: "Synthea",
        lastUpdated: "2026-03-22",
        status: "Review",
        domain: "Rheumatology"
    },
    {
        id: "C-004",
        name: "Post-MI Beta Blocker Cohort",
        description: "Patients surviving Myocardial Infarction with continuous beta-blocker therapy.",
        patientCount: "8,920",
        source: "Medicare",
        lastUpdated: "2026-03-10",
        status: "Certified",
        domain: "Cardiology"
    }
]

export function CohortLibrary() {
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null)

    const filteredCohorts = MOCK_COHORTS.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-foreground uppercase tracking-tight italic">Cohort Library</h1>
                    <p className="text-sm text-muted-foreground font-medium italic mt-1">Reusable patient populations for RWE protocol design.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-border bg-background hover:bg-muted/50 transition-all shadow-sm">
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                    </Button>
                    <Button size="sm" className="h-9 px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Cohort
                    </Button>
                </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search cohorts by name, description, or source..." 
                    className="pl-11 h-12 bg-white/50 backdrop-blur-sm border-border/50 rounded-2xl focus-visible:ring-primary/20 shadow-inner"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Grid Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
                <AnimatePresence mode="popLayout">
                    {filteredCohorts.map((cohort, index) => (
                        <motion.div
                            key={cohort.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2, delay: index * 0.05 }}
                            layout
                        >
                            <CohortCard cohort={cohort} onClick={() => setSelectedCohort(cohort)} />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    )
}

function CohortCard({ cohort, onClick }: { cohort: Cohort, onClick: () => void }) {
    return (
        <div 
            onClick={onClick}
            className="group relative bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 hover:shadow-xl hover:border-primary/30 transition-all cursor-pointer overflow-hidden shadow-sm"
        >
            {/* Status Badge */}
            <div className="flex items-center justify-between mb-4">
                <Badge variant="outline" className={cn(
                    "rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest border-transparent",
                    cohort.status === "Certified" ? "bg-success/10 text-emerald-600 dark:text-emerald-400" :
                    cohort.status === "Review" ? "bg-warning/10 text-amber-600 dark:text-amber-400" :
                    "bg-muted text-muted-foreground"
                )}>
                    {cohort.status === "Certified" && <Shield className="h-3 w-3 mr-1" />}
                    {cohort.status}
                </Badge>
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary">
                        <ArrowUpRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Content */}
            <div className="space-y-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="h-8 w-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                            <Users2 className="h-4 w-4" />
                        </div>
                        <h3 className="text-sm font-black text-foreground uppercase tracking-tight italic group-hover:text-primary transition-colors">{cohort.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground font-medium line-clamp-2 italic leading-relaxed pt-2">
                        {cohort.description}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                    <div className="space-y-1">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Patients</p>
                        <p className="text-sm font-bold text-foreground">{cohort.patientCount}</p>
                    </div>
                    <div className="space-y-1 text-right md:text-left">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Source</p>
                        <Badge variant="secondary" className="text-[10px] h-5 rounded-md font-bold text-primary/80 bg-primary/5 border-primary/10">
                            {cohort.source}
                        </Badge>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold italic">
                        <Clock className="h-3 w-3" />
                        Updated {cohort.lastUpdated}
                    </div>
                    <div className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                        {cohort.domain}
                    </div>
                </div>
            </div>

            {/* Hover Accent */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
        </div>
    )
}
