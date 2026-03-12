"use client"

import { useState } from "react"
import {
    FileText,
    Download,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    ExternalLink,
    Search,
    MessageSquare,
    ChevronRight,
    Loader2,
    Lock,
    Printer,
    Share2,
    FileCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { CSRDraft, ReportSection } from "@/lib/agents/reporting-agent"
import { StakeholderType } from "@/lib/evidence-center/types"

interface ReportingHubProps {
    report: CSRDraft
    onDownload: () => void
    stakeholderMode?: StakeholderType
    config?: any
}

export function ReportingHub({ 
    report, 
    onDownload,
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: ReportingHubProps) {
    const [activeSection, setActiveSection] = useState<string>(report.sections[0].id)
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        await new Promise(resolve => setTimeout(resolve, 2000))
        setIsExporting(false)
        onDownload()
    }

    return (
        <div className="flex h-full bg-slate-50 overflow-hidden rounded-2xl border border-border/50 shadow-2xl relative">
            {/* Subtle Texture Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30 z-0" />
            
            {/* Sidebar: Navigation & Checklist */}
            <div className="w-56 border-r border-border bg-muted/20 flex flex-col p-4 space-y-5 overflow-y-auto relative z-10">
                <div className="space-y-3">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Report Architecture</h3>
                    <div className="space-y-2">
                        {report.sections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={cn(
                                    "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left group",
                                    activeSection === section.id
                                        ? "bg-indigo-50 border border-indigo-200 text-indigo-700 shadow-sm"
                                        : "hover:bg-indigo-50/50 text-slate-500"
                                )}
                            >
                                <span className="text-[11px] font-black truncate pr-2 uppercase tracking-tight">{section.title}</span>
                                {section.status === "reviewed" ? (
                                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                ) : (
                                    <motion.div
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ repeat: Infinity, duration: 2 }}
                                        className="h-1.5 w-1.5 rounded-full bg-amber-500"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-5 pt-5 border-t border-border">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Submission Package</h3>
                    <div className="space-y-3">
                        <ChecklistItem label="TARGET 2025 Checklist" status="complete" />
                        <ChecklistItem label="Reconciliation Certificate" status="complete" />
                        <ChecklistItem label="Audit Log Hash (SHA-256)" status="complete" />
                        <ChecklistItem label="PICO Methodology Doc" status="complete" />
                        <ChecklistItem label="Adverse Event Narrative" status="pending" />
                    </div>
                </div>

                <div className="mt-auto pt-6">
                    <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 space-y-2">
                        <div className="flex items-center justify-between font-black text-[10px] uppercase text-indigo-600">
                            <span>Regulatory Score</span>
                            <span>{report.complianceScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${report.complianceScore}%` }}
                                className="h-full bg-indigo-600"
                            />
                        </div>
                        <p className="text-[9px] text-muted-foreground leading-relaxed italic">
                            High alignment with EMA/FDA RWE Guidance (Jan 2025).
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content: Writer View */}
            <div className="flex-1 flex flex-col min-w-0 bg-white z-10 shadow-[-20px_0_40px_rgba(0,0,0,0.02)]">
                {/* Fixed Toolbar */}
                <div className="h-12 border-b border-border/50 flex items-center justify-between px-6 bg-white/80 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <FileCheck className="h-4 w-4 text-emerald-600" />
                            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-foreground">CSR Drafting Terminal</span>
                        </div>
                        <div className="h-4 w-px bg-border/50" />
                        <span className="text-[10px] font-mono text-muted-foreground font-bold tracking-tight">FORMAT: FDA-ICH-E3 v.2025</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-slate-100">
                            <Printer className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-slate-100">
                            <Share2 className="h-4 w-4" />
                        </Button>
                        <Button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] px-6 h-9 rounded-xl uppercase tracking-widest gap-2"
                        >
                            {isExporting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
                            Compile Package
                        </Button>
                    </div>
                </div>

                {/* Report Canvas */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="max-w-3xl mx-auto space-y-8 pb-16">
                        {/* Title Section */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2">
                                <div className={cn("px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                    stakeholderMode === 'regulator' ? "bg-indigo-100 text-indigo-700 border border-indigo-200" :
                                        stakeholderMode === 'payer' ? "bg-emerald-100 text-emerald-700 border border-emerald-200" :
                                            stakeholderMode === 'hcp' ? "bg-violet-100 text-violet-700 border border-violet-200" :
                                                "bg-muted text-muted-foreground border border-border"
                                )}>
                                    {config.objectiveTitle}
                                </div>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                                Clinical Study Report: <br />
                                <span className="text-muted-foreground/60 font-medium">{report.studyTitle}</span>
                            </h2>
                            <div className="flex flex-wrap gap-4 pt-4">
                                <MetaBadge label="Protocol" value="V1.4.2" />
                                <MetaBadge label="Analysis" value="Doubly Robust" />
                                <MetaBadge label="Version" value="Pre-Submission" />
                                <MetaBadge label="Owner" value="ZS Helix Analyst" />
                                {report.digitalSignature && (
                                    <MetaBadge label="Audit Signature (Module C)" value={report.digitalSignature.slice(0, 12) + '...'} />
                                )}
                            </div>
                        </div>

                        {/* Abstract */}
                        <div className="p-10 rounded-[2.5rem] bg-indigo-50/50 border border-indigo-100 leading-relaxed italic text-slate-600 text-xl font-medium shadow-inner relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600/10" />
                            "{report.abstract}"
                        </div>

                        {/* Sections */}
                        <div className="space-y-10">
                            {report.sections.map((section) => (
                                <motion.div
                                    key={section.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className={cn(
                                        "space-y-6 transition-all",
                                        activeSection === section.id ? "opacity-100" : "opacity-30 hover:opacity-100"
                                    )}
                                >
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xl font-bold text-foreground tracking-tight uppercase">{section.title}</h4>
                                        <div className="flex gap-2">
                                            {section.citations.map((cite) => (
                                                <span key={cite} className="text-[10px] font-mono bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full flex items-center gap-1 border border-indigo-100">
                                                    <ShieldCheck className="h-2.5 w-2.5" />
                                                    {cite}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-lg text-slate-700 font-medium leading-[1.8] tracking-tight text-justify selection:bg-indigo-500/10">
                                        {section.content}
                                    </p>
                                    <div className="flex items-center gap-4 pt-4">
                                        <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-indigo-600 transition-colors">
                                            <MessageSquare className="h-3 w-3" />
                                            Annotate
                                        </button>
                                        <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-indigo-600 transition-colors">
                                            <Search className="h-3 w-3" />
                                            Verify Citation
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ChecklistItem({ label, status }: { label: string; status: "complete" | "pending" }) {
    return (
        <div className="flex items-center gap-3 group cursor-help">
            <div className={cn(
                "h-5 w-5 rounded-lg flex items-center justify-center transition-all",
                status === "complete" ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-100 text-slate-400 group-hover:bg-amber-500/10 group-hover:text-amber-600"
            )}>
                {status === "complete" ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
            </div>
            <span className={cn(
                "text-[10px] font-bold tracking-tight",
                status === "complete" ? "text-slate-500/70" : "text-slate-500 group-hover:text-amber-600"
            )}>{label}</span>
        </div>
    )
}

function MetaBadge({ label, value }: { label: string; value: string }) {
    return (
        <div className="px-5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col gap-1.5 shadow-sm">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-600/80 italic">{label}</span>
            <span className="text-[11px] font-black text-slate-800 tracking-tight">{value}</span>
        </div>
    )
}
