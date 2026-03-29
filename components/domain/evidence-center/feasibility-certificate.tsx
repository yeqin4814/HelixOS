"use client"

import { memo, useRef } from "react"
import { motion } from "framer-motion"
import { 
    FileText, 
    ShieldCheck, 
    CheckCircle2, 
    AlertTriangle, 
    XCircle, 
    Download, 
    Printer,
    Sparkles,
    Scale,
    Activity,
    Database,
    Fingerprint
} from "lucide-react"
import { cn } from "@/lib/utils"
import { FeasibilityCertificateData } from "@/lib/evidence-center/types"
import { Button } from "@/components/ui/button"

interface Props {
    data: FeasibilityCertificateData;
    onClose: () => void;
    onConfirm?: () => void;
}

export const FeasibilityCertificate = memo(function FeasibilityCertificate({ 
    data, 
    onClose,
    onConfirm
}: Props) {
    const componentRef = useRef<HTMLDivElement>(null);

    const getStatusColor = (rec: typeof data.recommendation) => {
        if (rec === "Go") return "text-emerald-600 bg-emerald-500/10 border-emerald-500/20";
        if (rec === "No-Go") return "text-red-600 bg-red-500/10 border-red-500/20";
        return "text-amber-600 bg-amber-500/10 border-amber-500/20";
    }

    const getStatusIcon = (rec: typeof data.recommendation) => {
        if (rec === "Go") return <CheckCircle2 className="h-6 w-6" />;
        if (rec === "No-Go") return <XCircle className="h-6 w-6" />;
        return <AlertTriangle className="h-6 w-6" />;
    }

    return (
        <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50 rounded-3xl overflow-hidden border border-border/50 shadow-2xl">
            {/* Header: Controls */}
            <div className="flex-none px-8 py-4 border-b border-border bg-background flex items-center justify-between">
                <div className="flex items-center gap-3 text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">RWE Feasibility Certificate</span>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest gap-2">
                        <Download className="h-3.5 w-3.5" />
                        Export PDF
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-widest gap-2">
                        <Printer className="h-3.5 w-3.5" />
                        Print
                    </Button>
                    <div className="w-px h-4 bg-border mx-2" />
                    <Button variant="secondary" size="sm" onClick={onClose} className="h-8 text-[10px] font-bold uppercase tracking-widest">
                        Close
                    </Button>
                </div>
            </div>

            {/* Certificate Body: The "The Paper" */}
            <div className="flex-1 overflow-y-auto p-12 bg-pattern">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    ref={componentRef}
                    className="max-w-4xl mx-auto bg-white dark:bg-slate-950 shadow-premium rounded-[40px] border border-border/50 p-16 space-y-12 relative overflow-hidden"
                >
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32" />
                    <div className="absolute top-10 right-10 flex items-center gap-2 opacity-10 grayscale select-none">
                         <Fingerprint className="h-24 w-24" />
                    </div>

                    {/* Cert Title Section */}
                    <div className="text-center space-y-6 relative z-10">
                         <Sparkles className="h-10 w-10 text-primary mx-auto opacity-80" />
                         <div className="space-y-2">
                            <h1 className="text-4xl font-black text-foreground tracking-tighter leading-none">RWE Feasibility Assessment</h1>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.4em]">Helix OS Marketplace Concierge</p>
                         </div>
                    </div>

                    {/* Status Stamp & Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative z-10 py-8">
                         <div className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Study ID</label>
                                <p className="text-sm font-bold font-mono">{data.studyId}</p>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Research Objective</label>
                                <h2 className="text-lg font-bold text-foreground leading-tight">{data.studyTitle}</h2>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Primary Dataset Source</label>
                                <p className="text-sm font-bold text-primary">{data.datasetName}</p>
                            </div>
                         </div>
                         
                         {/* Large Decision Stamp */}
                         <div className="flex flex-col items-center justify-center space-y-4">
                             <motion.div 
                                initial={{ scale: 0, rotate: -20 }}
                                animate={{ scale: 1, rotate: -5 }}
                                transition={{ type: "spring", damping: 10, stiffness: 100, delay: 0.5 }}
                                className={cn(
                                    "p-8 rounded-[40px] border-4 flex flex-col items-center gap-4 w-64 h-64 justify-center shadow-lg",
                                    getStatusColor(data.recommendation)
                                )}
                             >
                                {getStatusIcon(data.recommendation)}
                                <span className="text-5xl font-black tracking-tighter uppercase">{data.recommendation}</span>
                             </motion.div>
                             <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest tabular-nums">Certified {data.generatedAt}</p>
                         </div>
                    </div>

                    {/* Scores Section */}
                    <div className="grid grid-cols-3 gap-6 relative z-10 py-10 border-y border-border/50">
                         <ScoreBox 
                             icon={<Activity className="h-4 w-4" />} 
                             label="Clinical FFP" 
                             score={data.ffpBreakdown.clinical} 
                         />
                         <ScoreBox 
                             icon={<Scale className="h-4 w-4" />} 
                             label="Regulatory Compliance" 
                             score={data.ffpBreakdown.regulatory} 
                         />
                         <ScoreBox 
                             icon={<Database className="h-4 w-4" />} 
                             label="Technical Integrity" 
                             score={data.ffpBreakdown.technical} 
                         />
                    </div>

                    {/* Rationale Section */}
                    <div className="space-y-6 relative z-10">
                         <div className="space-y-4">
                            <h3 className="text-sm font-black text-foreground flex items-center gap-2 uppercase tracking-wide">
                                Concierge Rationale & Mitigation Strategy
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                {data.rationale}
                            </p>
                         </div>

                         {data.criticalGaps.length > 0 && (
                            <div className="space-y-4 pt-6">
                                <h3 className="text-[10px] font-black text-red-600 uppercase tracking-widest flex items-center gap-2">
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                    Critical Gaps Identified
                                </h3>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {data.criticalGaps.map((gap, i) => (
                                        <li key={i} className="flex items-center gap-3 text-[11px] font-bold text-slate-700 bg-red-500/5 border border-red-500/10 p-3 rounded-xl">
                                             <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                             {gap}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                         )}
                    </div>

                    {/* Footer: Signatures & Confirmation */}
                    <div className="pt-20 border-t border-border flex items-end justify-between relative z-10 flex-wrap gap-8">
                         <div className="space-y-2">
                             <div className="h-12 w-48 bg-muted/20 border-b border-muted-foreground/30 flex items-center justify-center italic text-lg font-light text-slate-500">
                                 Marketplace Concierge
                             </div>
                             <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Helix OS Agent Signature</p>
                         </div>
                         
                         <div className="flex items-center gap-12">
                            <div className="text-right space-y-1">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Study Final Pass Score</p>
                                <p className="text-3xl font-black text-primary">{data.ffpScore}%</p>
                            </div>

                            {onConfirm && (
                                <Button 
                                    onClick={onConfirm}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl px-12 h-14 font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 gap-3 text-xs"
                                >
                                    Accept & Advance to {data.recommendation === 'Go' ? 'Analytic Design' : 'Next Stage'}
                                    <Sparkles className="h-4 w-4" />
                                </Button>
                            )}
                         </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
})

function ScoreBox({ icon, label, score }: { icon: React.ReactNode, label: string, score: number }) {
    return (
        <div className="flex flex-col items-center gap-4 group">
            <div className="h-10 w-10 rounded-xl bg-slate-50 border border-border flex items-center justify-center text-primary group-hover:bg-primary/5 transition-colors">
                {icon}
            </div>
            <div className="text-center space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest leading-none block">{label}</span>
                <span className={cn(
                    "text-xl font-black tracking-tight",
                    score >= 90 ? "text-emerald-600" : score >= 70 ? "text-amber-600" : "text-red-600"
                )}>
                    {score}%
                </span>
            </div>
            <div className="w-full h-1 bg-muted/40 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    className={cn(
                        "h-full",
                        score >= 90 ? "bg-emerald-500" : score >= 70 ? "bg-amber-500" : "bg-red-500"
                    )}
                />
            </div>
        </div>
    )
}
