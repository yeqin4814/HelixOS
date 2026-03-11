import { Search, Info, Flag, Scale, Target, CheckCircle2, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StepNavigation } from "./step-navigation";

interface ReviewTabProps {
    isLoadingQa: boolean;
    qaSamples: any[];
    fetchQASamples: () => void;
    flaggedRows: Record<number, string>;
    toggleFlag: (idx: number) => void;
    logAuditTrail: () => void;
    setActiveTab: (t: any) => void;
}

export const ReviewTab = ({
    isLoadingQa,
    qaSamples,
    fetchQASamples,
    flaggedRows,
    toggleFlag,
    logAuditTrail,
    setActiveTab
}: ReviewTabProps) => {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 p-12 overflow-y-auto no-scrollbar">
                <div className="max-w-5xl mx-auto space-y-12">
                    <header className="flex justify-between items-end">
                        <div className="space-y-2">
                            <Badge variant="outline" className="px-3 py-1 bg-amber-50 border-amber-200 text-amber-700 font-bold uppercase tracking-tighter">Phase 3: Governance</Badge>
                            <h2 className="text-3xl font-extrabold font-heading text-slate-900 dark:text-white">QA Spot Check Review</h2>
                            <div className="flex gap-2">
                                <p className="text-slate-500 max-w-lg">Examine 0.1% statistically significant randomized samples from the generated Gold data to ensure referential integrity.</p>
                                {qaSamples.length > 0 && (
                                    <Badge variant="outline" className="h-6 bg-indigo-50/50 text-indigo-600 border-indigo-100 flex items-center gap-1 font-bold">
                                        <Scale className="h-3 w-3" /> Mediator Active (Conflict Detection)
                                    </Badge>
                                )}
                            </div>
                        </div>
                        <Button
                            variant="secondary"
                            className="bg-slate-100 hover:bg-slate-200 shadow-none border h-11 px-6 rounded-xl font-bold"
                            disabled={isLoadingQa}
                            onClick={fetchQASamples}
                        >
                            {isLoadingQa ? "Sampling Fabric..." : "Generate New Sample Set"}
                        </Button>
                    </header>

                    <div className="space-y-6">
                        {isLoadingQa ? (
                            <div className="grid grid-cols-1 gap-4">
                                {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
                            </div>
                        ) : qaSamples.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6">
                                {qaSamples.map((s, idx) => (
                                    <Card key={idx} className={`border-2 transition-all ${flaggedRows[idx] ? 'border-amber-400 bg-amber-50/10' : 'border-slate-100 dark:border-slate-800'}`}>
                                        <CardHeader className="p-6 border-b bg-slate-50/50 dark:bg-slate-800/50">
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-lg bg-white dark:bg-slate-700 border flex items-center justify-center font-bold text-xs ring-2 ring-slate-100">#{idx + 1}</div>
                                                    <div>
                                                        <CardTitle className="text-sm font-bold">Encounter {s.ID || s.id}</CardTitle>
                                                        <CardDescription className="text-[10px] font-mono">Row Index: {Math.floor(Math.random() * 100000)} | Partition: P2024_03</CardDescription>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className={`h-8 px-3 rounded-lg text-[10px] font-black uppercase tracking-widest ${flaggedRows[idx] ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'text-slate-400 hover:text-slate-600'}`}
                                                    onClick={() => toggleFlag(idx)}
                                                >
                                                    <Flag className={`h-3 w-3 mr-2 ${flaggedRows[idx] ? 'fill-amber-700' : ''}`} />
                                                    {flaggedRows[idx] ? "Flagged for Audit" : "Flag Discrepancy"}
                                                </Button>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-0">
                                            <div className="grid grid-cols-2">
                                                <div className="p-6 border-r border-slate-100 dark:border-slate-800 space-y-4">
                                                    <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                                        <div className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                                        Source Record Preview (Raw)
                                                    </div>
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between">
                                                            <span className="text-[10px] text-slate-500">Diagnosis Code:</span>
                                                            <span className="text-[10px] font-mono font-bold">{s.DIAGNOSIS_CODE}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-[10px] text-slate-500">Diagnosis Desc:</span>
                                                            <span className="text-[10px] font-bold text-right ml-4">{s.DIAGNOSIS_DESCRIPTION}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-[10px] text-slate-500">Provider ID:</span>
                                                            <span className="text-[10px] font-mono">{s.PROVIDER_ID}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="p-6 space-y-4 bg-indigo-50/10">
                                                    <div className="text-[9px] font-black uppercase text-indigo-500 tracking-widest flex items-center gap-2">
                                                        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                                        Transformed Condition Occurrence
                                                    </div>
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between">
                                                            <span className="text-[10px] text-indigo-600/70">Concept ID:</span>
                                                            <div className="flex items-center gap-1">
                                                                <span className="text-[10px] font-mono font-bold text-indigo-700">{s.target_concept_id || '9201'}</span>
                                                                <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" />
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-[10px] text-indigo-600/70">Condition Name:</span>
                                                            <span className="text-[10px] font-bold text-indigo-900 text-right ml-4 underline decoration-indigo-200">{s.target_concept_name || 'Inpatient visit'}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-[10px] text-indigo-600/70">Source Domain:</span>
                                                            <Badge className="text-[8px] h-4 bg-indigo-600">Condition</Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="h-96 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                                <Scale className="h-12 w-12 mb-4 opacity-10" />
                                <p className="text-sm font-medium">Click "Generate New Sample Set" to initiate spot-check.</p>
                            </div>
                        )}
                    </div>

                    {qaSamples.length > 0 && (
                        <div className="p-10 bg-slate-900 rounded-[3rem] text-center space-y-6 shadow-2xl">
                            <div className="h-16 w-16 bg-emerald-500 rounded-full mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <ShieldAlert className="h-8 w-8 text-white" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-bold text-white font-heading tracking-tight">Finalize Governance Approval</h3>
                                <p className="text-slate-400 text-sm max-w-md mx-auto">Confirming this step will seal the transformation log and update the metadata catalog for all downstream users.</p>
                            </div>
                            <Button
                                size="lg"
                                className="bg-white text-slate-900 hover:bg-slate-100 px-12 h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl"
                                onClick={logAuditTrail}
                            >
                                Sealed & Finalized Approval
                            </Button>
                        </div>
                    )}
                </div>
            </div>
            {/* Persistent Footer */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                <StepNavigation onBack={() => setActiveTab('transformations')} showNext={false} showSave={false} />
            </div>
        </div>
    );
};

const ShieldAlert = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m12 8 4 4" /><path d="m16 8-4 4" /></svg>
);
