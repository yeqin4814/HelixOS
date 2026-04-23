"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    X, 
    Search, 
    BookOpen, 
    Users, 
    Hash, 
    ChevronRight,
    ArrowUpRight,
    Plus,
    Copy,
    Info,
    Clock
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { cn } from "@/lib/utils"
import { TemplateGallery } from "./study-templates"
import { SystemActivityHub } from "../global/system-activity-hub"

interface EvidenceToolkitProps {
    isOpen: boolean
    onClose: () => void
    onSelect?: (item: any) => void
    defaultTab?: ToolkitTab
}

type ToolkitTab = "templates" | "cohorts" | "variables" | "activity"

export function EvidenceToolkit({ isOpen, onClose, onSelect, defaultTab = "templates" }: EvidenceToolkitProps) {
    const [activeTab, setActiveTab] = useState<ToolkitTab>(defaultTab)
    const [searchQuery, setSearchQuery] = useState("")

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 w-[500px] bg-card border-l border-border shadow-2xl z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-border bg-muted/20">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                        <BookOpen className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-sm font-black uppercase tracking-widest text-foreground">Evidence Toolkit</h2>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight italic mt-0.5">Accelerate Design & Feasibility</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-8 w-8 hover:bg-muted/50">
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Search library..." 
                                    className="pl-9 h-10 bg-background border-border/50 focus-visible:ring-primary/30 placeholder:text-muted-foreground/80 focus:bg-white transition-all shadow-inner"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Navigation Tabs - Ensuring labels fit in the container */}
                        <div className="flex border-b border-border bg-muted/10 p-1 mx-4 my-4 rounded-xl gap-1 overflow-x-auto no-scrollbar">
                            <ToolkitTabButton 
                                active={activeTab === "templates"} 
                                onClick={() => setActiveTab("templates")}
                                icon={BookOpen}
                                label="Templates"
                            />
                            <ToolkitTabButton 
                                active={activeTab === "cohorts"} 
                                onClick={() => setActiveTab("cohorts")}
                                icon={Users}
                                label="Cohorts"
                            />
                            <ToolkitTabButton 
                                active={activeTab === "variables"} 
                                onClick={() => setActiveTab("variables")}
                                icon={Hash}
                                label="Variables"
                            />
                            <ToolkitTabButton 
                                active={activeTab === "activity"} 
                                onClick={() => setActiveTab("activity")}
                                icon={Clock}
                                label="Activity"
                            />
                        </div>

                        {/* Content Area - Scrollable for non-activity tabs */}
                        <div className={cn(
                            "flex-1 px-6 pb-6 custom-scrollbar",
                            activeTab !== "activity" ? "overflow-y-auto" : "overflow-hidden"
                        )}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    transition={{ duration: 0.2 }}
                                    className={cn("space-y-6", activeTab === "activity" && "h-full flex flex-col")}
                                >
                                    {activeTab === "templates" && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 italic">Standardized SAPs</h3>
                                                <Button variant="link" size="sm" className="text-[10px] p-0 h-auto uppercase font-black text-primary hover:no-underline">New Template</Button>
                                            </div>
                                            <TemplateGallery type="sap" onSelect={onSelect || (() => {})} />
                                            
                                            <div className="pt-4 border-t border-border">
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80 italic mb-4">Publication Frameworks</h3>
                                                <TemplateGallery type="publication" onSelect={onSelect || (() => {})} />
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === "cohorts" && (
                                        <div className="space-y-4">
                                            {[
                                                { name: "Adult NSCLC (Baseline)", count: "142,502", source: "MarketScan" },
                                                { name: "Treatment Naive T2D", count: "35,102", source: "Optum" },
                                                { name: "RA Severe (Anti-TNF Exp.)", count: "12,401", source: "Synthea" }
                                            ].map((cohort, i) => (
                                                <ToolkitItemCard key={i} title={cohort.name} meta={`${cohort.count} Patients • ${cohort.source}`} icon={Users} />
                                            ))}
                                        </div>
                                    )}

                                    {activeTab === "variables" && (
                                        <div className="space-y-4">
                                            {[
                                                { name: "CCI Score (Modified)", type: "Comorbidity Index", source: "Algorithm" },
                                                { name: "HbA1c Lab (Last Value)", type: "Clinical Lab", source: "FHIR" },
                                                { name: "Prior Treatment Duration", type: "Derived Metric", source: "Computed" }
                                            ].map((variable, i) => (
                                                <ToolkitItemCard key={i} title={variable.name} meta={`${variable.type} • ${variable.source}`} icon={Hash} />
                                            ))}
                                        </div>
                                    )}

                                    {activeTab === "activity" && (
                                        <div className="h-full">
                                            <SystemActivityHub className="border-none bg-transparent shadow-none" />
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Footer Notification */}
                        <div className="p-4 bg-muted/30 border-t border-border mt-auto">
                            <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5 border border-primary/10">
                                <Info className="h-3.5 w-3.5 text-primary shrink-0" />
                                <p className="text-[10px] font-medium text-muted-foreground leading-tight italic">
                                    Select an item to pick it up. You can drag these into your Study Canvas or Sandbox for protocol injection.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

function ToolkitTabButton({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[10px] font-black uppercase tracking-tight transition-all hover:scale-[1.02] active:scale-[0.98] min-w-0 truncate",
                active ? "bg-background text-primary shadow-sm ring-1 ring-border/50" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
        >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
        </button>
    )
}

function ToolkitItemCard({ title, meta, icon: Icon }: { title: string, meta: string, icon: any }) {
    return (
        <div className="group p-4 rounded-xl border border-border bg-background hover:bg-muted/30 hover:shadow-md transition-all cursor-pointer relative overflow-hidden hover:scale-[1.01] active:translate-y-0.5 shadow-sm">
            <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg">
                    <Plus className="h-3.5 w-3.5 text-primary" />
                </Button>
            </div>
            <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors border border-border/50">
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <h4 className="text-xs font-black text-foreground uppercase tracking-tight leading-none mb-1.5">{title}</h4>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter leading-none italic">{meta}</p>
                </div>
            </div>
        </div>
    )
}
