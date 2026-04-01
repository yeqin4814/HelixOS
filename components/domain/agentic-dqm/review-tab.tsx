import { Search, Info, Flag, Scale, Target, CheckCircle2, Bot, ShieldCheck, Dna, Activity, Sparkles, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StepNavigation } from "./step-navigation";
import { cn } from "@/lib/utils";


interface ReviewTabProps {
    stagingTable: string;
    isLoadingQa: boolean;
    qaSamples: any[];
    fetchQASamples: () => void;
    flaggedRows: Record<number, string>;
    toggleFlag: (idx: number) => void;
    logAuditTrail: () => void;
    setActiveTab: (t: any) => void;
    showToast?: (opts: any) => void;
    executionResults?: any;
}

export const ReviewTab = ({
    stagingTable,
    isLoadingQa,
    qaSamples,
    fetchQASamples,
    flaggedRows,
    toggleFlag,
    logAuditTrail,
    setActiveTab,
    showToast,
    executionResults
}: ReviewTabProps) => {
    return (
        <div className="flex flex-col h-full overflow-hidden bg-transparent">
            <div className="flex-1 p-10 overflow-y-auto no-scrollbar">
                <div className="max-w-5xl mx-auto space-y-16 py-10">
                    <header className="flex justify-between items-end gap-10">
                        <div className="space-y-4">
                            <Badge variant="outline" className="px-4 py-1 bg-amber-600 dark:bg-amber-500 text-white border-none font-bold uppercase tracking-wider text-xs shadow-lg shadow-amber-600/20">
                                Verification Sequence: Step 04
                            </Badge>
                            <h2 className="text-2xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">QA Review</h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={logAuditTrail}
                                className="h-10 px-6 rounded-xl border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-900 shadow-sm"
                            >
                                <ShieldCheck className="h-4 w-4 mr-2" />
                                Export Audit Trail
                            </Button>
                            <Button 
                                size="sm" 
                                onClick={fetchQASamples}
                                disabled={isLoadingQa}
                                className="h-10 px-6 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
                            >
                                <Activity className={`h-4 w-4 mr-2 ${isLoadingQa ? 'animate-spin' : ''}`} />
                                {isLoadingQa ? "Sampling..." : "Run Consistency Scan"}
                            </Button>
                        </div>
                    </header>

                    {executionResults?.verification && (
                        <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <Card className="border-2 border-slate-200/50 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] overflow-hidden shadow-2xl shadow-indigo-500/5 transition-all hover:border-indigo-200 dark:hover:border-indigo-800">
                                <CardHeader className="p-8 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-50/40 dark:bg-slate-800/40">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                                                <Activity className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">Automated Quality Overview</CardTitle>
                                                <CardDescription className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1 italic">
                                                    Real-time Data Quality Dashboard (DQD) — Verification Stage Result
                                                </CardDescription>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="px-3 py-1 bg-green-500/10 text-green-600 border-green-500/20 font-bold uppercase tracking-tighter text-[10px]">
                                                {executionResults.verification.details.filter((r: any) => r.status === 'PASS').length} PASSED
                                            </Badge>
                                            <Badge variant="outline" className="px-3 py-1 bg-red-500/10 text-red-600 border-red-500/20 font-bold uppercase tracking-tighter text-[10px]">
                                                {executionResults.verification.details.filter((r: any) => r.status === 'FAIL').length} FAILED
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-800/50">
                                        {executionResults.verification.details.map((check: any, i: number) => (
                                            <div key={i} className="group p-6 flex items-center justify-between transition-all hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                                <div className="flex items-center gap-6">
                                                    <div className={cn(
                                                        "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                                                        check.status === 'PASS' 
                                                            ? "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-500 group-hover:scale-110" 
                                                            : check.status === 'WARN'
                                                            ? "bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500 group-hover:scale-110"
                                                            : "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-500 group-hover:animate-pulse"
                                                    )}>
                                                        {check.status === 'PASS' ? <CheckCircle2 className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight">{check.name || check.type}</p>
                                                        <div className="flex items-center gap-3 mt-1.5">
                                                            <Badge variant="ghost" className="text-[10px] font-mono tracking-tighter bg-slate-100 dark:bg-slate-800/50 text-slate-500 uppercase px-1.5 h-4">
                                                                {check.table}
                                                            </Badge>
                                                            <p className="text-xs font-medium text-slate-400 leading-none italic">{check.message}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                {check.violations > 0 && (
                                                    <Badge variant="outline" className={cn(
                                                        "px-3 py-1 font-mono text-xs border-none shadow-sm",
                                                        check.status === 'FAIL' ? "bg-red-600 text-white" : "bg-amber-500 text-white"
                                                    )}>
                                                        {check.violations} VIOLATIONS
                                                    </Badge>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </section>
                    )}

                    <div className="space-y-8" aria-live="polite">
                        {isLoadingQa ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="relative mb-12">
                                    <PulseLoader active={true} />
                                    <div className="relative z-10 h-28 w-28 rounded-[48px] bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-2xl shadow-indigo-500/5">
                                        <Activity className="h-10 w-10 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                                    </div>
                                </div>
                                <h3 className="text-lg font-black uppercase tracking-tighter text-slate-900 dark:text-white mb-3">Synthesizing Validation Stream</h3>
                                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-relaxed max-w-sm mx-auto">
                                    Cross-referencing source data patterns with CDM V5.4.1 constraints. Detecting potential semantic drift and integrity violations.
                                </p>
                            </div>
                        ) : qaSamples.length > 0 ? (
                            <div className="grid grid-cols-1 gap-8">
                                {qaSamples.map((s, idx) => (
                                    <div 
                                        key={idx} 
                                        className={`group relative border-2 transition-all duration-500 rounded-[2.5rem] overflow-hidden ${flaggedRows[idx] ? 'border-amber-500 bg-amber-50/20 dark:bg-amber-500/5' : 'border-slate-200/60 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md hover:border-indigo-200 dark:hover:border-indigo-800'}`}
                                    >
                                        <div className="p-8 border-b border-slate-200/40 dark:border-slate-800/40 flex justify-between items-center bg-slate-50/40 dark:bg-slate-800/40">
                                            <div className="flex items-center gap-5">
                                                <div className="h-12 w-12 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200/50 dark:border-slate-700 flex items-center justify-center font-bold text-sm text-slate-800 dark:text-slate-200 shadow-sm" aria-hidden="true">
                                                    #{idx + 1}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white uppercase">Encounter ID: {s.ENCOUNTER_ID || 'UNSPECIFIED'}</h4>
                                                        <Badge variant="ghost" className="text-xs font-mono tracking-tight bg-slate-200/50 dark:bg-slate-800 text-slate-500">P2024_Q1_SEG_0{idx + 1}</Badge>
                                                    </div>
                                                    <p className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider underline decoration-dotted">Global Index Hash: 0x{((idx + 1) * 0xABCDEF).toString(16).substring(0, 8).toUpperCase()}</p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={flaggedRows[idx] ? "Remove flag from sample" : "Flag discrepancy for audit"}
                                                className={`h-11 px-6 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${flaggedRows[idx] ? 'bg-amber-500 text-white hover:bg-amber-600' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                                onClick={() => toggleFlag(idx)}
                                            >
                                                <Flag className={`h-4 w-4 mr-2 ${flaggedRows[idx] ? 'fill-white' : ''}`} aria-hidden="true" />
                                                {flaggedRows[idx] ? "Flagged for Re-Audit" : "Flag Discrepancy"}
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-2 min-h-[220px]">
                                            <div className="p-10 border-r border-slate-200/40 dark:border-slate-800/40 space-y-8">
                                                <div className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-3">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                                                    Source Data
                                                </div>
                                                <div className="space-y-5">
                                                    <div className="flex justify-between items-baseline group/item">
                                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                                                            {s.domain === 'Drug' ? 'Drug / NDC' : (s.domain === 'Measurement' ? 'LOINC / Lab' : (s.domain === 'Procedure' ? 'CPT / Code' : 'Source Code'))}
                                                        </span>
                                                        <span className="text-xs font-mono font-black text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                                                            {s.SOURCE_CODE || s.DIAGNOSIS_CODE || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-baseline group/item">
                                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Full Descriptor</span>
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white text-right ml-10 italic leading-snug">
                                                            "{s.SOURCE_DESCRIPTION || s.DIAGNOSIS_DESCRIPTION || 'No Description'}"
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-baseline group/item">
                                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Entity Identity</span>
                                                        <span className="text-xs font-mono text-slate-500">
                                                            {s.PROVIDER_ID || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-10 space-y-8 bg-indigo-500/5 group-hover:bg-indigo-500/10 transition-colors duration-500">
                                                <div className="text-xs font-bold uppercase text-indigo-500 dark:text-indigo-400 tracking-wider flex items-center gap-3">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                                    Converted Data
                                                </div>
                                                <div className="space-y-5">
                                                    <div className="flex justify-between items-baseline">
                                                        <span className="text-xs font-bold text-indigo-600/70 dark:text-indigo-400/60 uppercase tracking-tight">OMOP Concept ID</span>
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                                            <span className="text-sm font-mono font-bold text-indigo-900 dark:text-indigo-100 underline decoration-indigo-300 decoration-2 underline-offset-4">
                                                                {s.target_concept_id || (s.raw && (s.raw.target_concept_id || s.raw.condition_concept_id)) || 'N/A'}
                                                            </span>
                                                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-between items-baseline">
                                                        <span className="text-xs font-bold text-indigo-600/70 dark:text-indigo-400/60 uppercase tracking-tight">Target Domain Name</span>
                                                        <span className="text-sm font-bold text-indigo-950 dark:text-indigo-50 text-right ml-10 uppercase tracking-tight">
                                                            {s.target_concept_name || (s.raw && (s.raw.target_concept_name || s.raw.concept_name)) || 'No Mapping Found'}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center pt-2">
                                                        <span className="text-xs font-bold text-indigo-600/70 dark:text-indigo-400/60 uppercase tracking-tight">Table Domain</span>
                                                        <Badge className={cn(
                                                            "text-xs font-bold tracking-wider px-3 py-1 rounded-lg shadow-lg uppercase",
                                                            s.domain === 'Genomic' ? "bg-purple-600 text-white shadow-purple-600/20" : "bg-indigo-600 text-white shadow-indigo-600/20"
                                                        )}>
                                                            {s.domain || (s.raw && s.raw.domain) || 'UNKNOWN'}
                                                        </Badge>
                                                    </div>

                                                    {/* Genomic Metadata Expansion */}
                                                    {(s.domain === 'Genomic' || s.variant_occurrence_id) && (
                                                        <div className="mt-6 pt-6 border-t border-indigo-500/10 space-y-4">
                                                            <div className="flex justify-between items-baseline">
                                                                <span className="text-[10px] font-black text-purple-500 uppercase tracking-tighter">Variant Allele Freq (VAF)</span>
                                                                <span className={cn(
                                                                    "text-sm font-mono font-bold",
                                                                    (s.vaf > 1.0 || s.vaf < 0) ? "text-red-500" : "text-purple-600 dark:text-purple-400"
                                                                )}>
                                                                    {s.vaf || '0.00'}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between items-baseline">
                                                                <span className="text-[10px] font-black text-purple-500 uppercase tracking-tighter">HGVS Notation</span>
                                                                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                                                                    {s.hgvs_notation || 'n/a'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-[400px] border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] flex flex-col items-center justify-center text-slate-400 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-700 relative overflow-hidden">
                                {/* Ambient Background Nodes */}
                                <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-40">
                                    <FloatingNode delay={0} x="20%" y="30%" size={120} color="indigo" />
                                    <FloatingNode delay={2} x="70%" y="60%" size={80} color="emerald" />
                                    <FloatingNode delay={4} x="40%" y="80%" size={150} color="blue" />
                                </div>

                                <div className="relative z-10 text-center space-y-4">
                                    <div className="h-20 w-20 rounded-3xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-700">
                                        <Scale className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-black text-slate-400 dark:text-slate-600 tracking-tighter uppercase">No Active Sample Stream</p>
                                        <p className="text-[10px] font-bold text-slate-400/80 uppercase tracking-widest mt-1">Initialize spot-check to verify the conversion artifacts.</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {qaSamples.length > 0 && (
                        <div className="relative p-1 bg-slate-900 dark:bg-black rounded-[3.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden group">
                            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-emerald-500/20 to-transparent opacity-50" />
                            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-indigo-500 opacity-20 group-hover:opacity-40 blur-2xl transition-opacity duration-1000" />
                            
                            <div className="relative bg-slate-900 dark:bg-slate-950 rounded-[3.4rem] p-16 text-center space-y-10 border border-white/5">
                                <div className="h-24 w-24 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-[2rem] mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)] rotate-3 hover:rotate-0 transition-transform duration-500">
                                    <ShieldCheck className="h-12 w-12 text-white" />
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-4xl font-black text-white font-heading tracking-tighter">Attest & Finalize Governance</h3>
                                    <p className="text-slate-400 text-base max-w-xl mx-auto font-medium leading-relaxed">
                                        Confirming this action will sign the transformation manifest with your identity, seal the audit trail, and promote these projections to the production-ready Gold zone.
                                    </p>
                                </div>
                                <Button
                                    size="lg"
                                    className="bg-white text-slate-900 hover:bg-emerald-50 hover:scale-105 active:scale-95 px-16 h-20 rounded-3xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl transition-all duration-300"
                                    onClick={logAuditTrail}
                                >
                                    <CheckCircle2 className="mr-4 h-6 w-6 text-emerald-500" />
                                    Sign & Promote to Production
                                </Button>
                                <div className="flex justify-center items-center gap-8 pt-4">
                                    <div className="flex flex-col items-center">
                                        <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Trust Store</span>
                                        <span className="text-sm font-bold text-slate-400">SOC2 Type II</span>
                                    </div>
                                    <div className="h-8 w-px bg-white/10" />
                                    <div className="flex flex-col items-center">
                                        <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Protocol</span>
                                        <span className="text-sm font-bold text-slate-400">AES-256 GCM</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* Persistent Footer */}
            <div className="p-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                <StepNavigation 
                    onBack={() => setActiveTab('transform')} 
                    onNext={() => {
                        logAuditTrail();
                        showToast?.({ title: "Clinical Commission Success", variant: "success" });
                    }}
                    nextLabel="Finalize Ingestion" 
                    backLabel="Back to Transformations"
                />
            </div>
        </div>
    );
};

const PulseLoader = ({ active }: { active: boolean }) => {
    if (!active) return null;
    return (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            {[0, 1, 2].map((i) => (
                <motion.div
                    key={i}
                    initial={{ scale: 0.8, opacity: 0.5 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        delay: i * 1,
                        ease: "easeOut"
                    }}
                    className="absolute h-28 w-28 rounded-[48px] border-2 border-emerald-500/30"
                />
            ))}
        </div>
    );
};

const FloatingNode = ({ x, y, size, color, delay }: { x: string, y: string, size: number, color: string, delay: number }) => {
    const colorClasses = {
        indigo: "bg-indigo-500/10 border-indigo-500/20",
        emerald: "bg-emerald-500/10 border-emerald-500/20",
        blue: "bg-blue-500/10 border-blue-500/20"
    }[color as 'indigo' | 'emerald' | 'blue'];

    return (
        <motion.div
            aria-hidden="true"
            initial={{ x, y }}
            animate={{ 
                y: ["-20px", "20px", "-20px"],
                rotate: [0, 10, 0]
            }}
            transition={{
                duration: 10 + Math.random() * 5,
                repeat: Infinity,
                delay,
                ease: "easeInOut"
            }}
            style={{ width: size, height: size }}
            className={cn("absolute rounded-full border blur-[1px]", colorClasses)}
        />
    );
};


const ShieldAlert = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m12 8 4 4" /><path d="m16 8-4 4" /></svg>
);
