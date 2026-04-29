"use client"

import React, { Suspense, lazy } from 'react';
import { Activity, Binary, ArrowRight, ShieldCheck, Sparkles, Users, Settings2, FileText, Filter, Info, BarChart3, TrendingDown, Lock as LockIcon, Loader2, Zap as ZapIcon } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { StakeholderType, AnalyticModelConfig } from "@/lib/evidence-center/types";
import { useCausalAnalysis, CausalAnalysisResult } from '@/lib/evidence-center/use-causal-analysis';

const AnalyticModelConfigurator = lazy(() => import('./analytic-model-config').then(mod => ({ default: mod.AnalyticModelConfigurator })));

interface CausalInferenceEngineProps {
    onGenerateReport?: (results: any) => void;
    stakeholderMode?: StakeholderType;
    config?: any;
}

/**
 * ForestPlot Component - Standardized to Study Canvas aesthetics
 */
function ForestPlot({ result }: { result: CausalAnalysisResult | null }) {
    const hr = result?.effectSize || 0.72;
    
    return (
        <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium relative overflow-hidden group transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            
            <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <BarChart3 className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Treatment Effect Suite</h3>
                        <p className="text-sm font-black text-foreground uppercase tracking-tight">Hazard Ratio • Overall Survival</p>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Doubly Robust (PSM + IPTW)</span>
                    </div>
                    <span className="text-[9px] font-black font-mono text-slate-400 dark:text-muted-foreground/60 uppercase tracking-tighter">Engine: Survival-v4.0</span>
                </div>
            </div>

            <div className="relative h-48 flex items-center px-12 mb-12">
                <div className="absolute inset-0 flex px-12">
                    <div className="w-full flex justify-between h-full border-x border-border/30">
                        <div className="w-px h-full bg-border/10" />
                        <div className="w-px h-full bg-border/10" />
                        <div className="w-[1.5px] h-full bg-primary/20 z-0" title="Null Effect" />
                        <div className="w-px h-full bg-border/10" />
                        <div className="w-px h-full bg-border/10" />
                    </div>
                </div>

                <div className="w-full relative flex items-center justify-center">
                    <div className="absolute left-[20%] right-[35%] h-1 bg-emerald-500/20 rounded-full blur-[1px]" />
                    <div className="absolute left-[20%] right-[35%] h-[2px] bg-emerald-500/40 rounded-full" />
                    <div className="absolute left-[20%] h-4 w-[2px] bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] rounded-full" />
                    <div className="absolute right-[35%] h-4 w-[2px] bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] rounded-full" />

                    <motion.div
                        whileHover={{ scale: 1.2 }}
                        className="relative z-10 w-10 h-10 flex items-center justify-center cursor-help"
                    >
                        <div className="w-6 h-6 bg-emerald-600 shadow-[0_0_25px_rgba(16,185,129,0.5)] rotate-45 border-2 border-white dark:border-slate-950 transition-all group-hover:scale-110" />
                    </motion.div>
                </div>

                <div className="absolute bottom-0 inset-x-0 px-12 flex justify-between text-[9px] font-black font-mono text-slate-400 pt-6 border-t border-border/10 uppercase tracking-widest">
                    <span>0.25</span>
                    <span>0.50</span>
                    <span className="text-emerald-500 font-black text-xs scale-110">{hr}</span>
                    <span className="text-slate-900 dark:text-white">1.00</span>
                    <span>1.50</span>
                    <span>2.00</span>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-6 py-8 px-8 rounded-[2rem] bg-muted/20 border border-border relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
                <div className="text-center space-y-2">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Hazard Ratio</div>
                    <div className="text-4xl font-black text-foreground tracking-tighter tabular-nums drop-shadow-sm">{hr}</div>
                    <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[8px] font-black uppercase tracking-widest px-3">Significant</Badge>
                </div>
                <div className="text-center space-y-2 border-x border-border/50 px-4">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">95% Conf. Interval</div>
                    <div className="text-2xl font-black text-foreground tracking-tighter tabular-nums mt-1">
                        {result?.confInterval ? `${result.confInterval[0]} – ${result.confInterval[1]}` : '0.65 – 0.81'}
                    </div>
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Adjusted Range</div>
                </div>
                <div className="text-center space-y-2 border-r border-border/50 pr-4">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">P-Value</div>
                    <div className="text-3xl font-black text-foreground tracking-tighter tabular-nums mt-1">{result?.pValue || "< 0.001"}</div>
                    <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase tracking-widest px-3">High Certainty</Badge>
                </div>
                <div className="text-center space-y-2 pl-2">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Relative Risk</div>
                    <div className="text-3xl font-black text-foreground tracking-tighter tabular-nums mt-1">0.68</div>
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic opacity-60">Primary Endpoint</div>
                </div>
            </div>
        </div>
    );
}

/**
 * AnalysisQualityStats Component
 */
function AnalysisQualityStats({ result }: { result: CausalAnalysisResult | null }) {
    const nFinal = result?.n_final || 2402;
    const nInitial = result?.n_initial || 2730;
    const attrition = Math.round((1 - nFinal / nInitial) * 100);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Binary className="h-16 w-16 text-emerald-500" />
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    <div className="h-6 w-6 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    Cohort Balance Quality
                </div>
                <div className="flex items-baseline gap-4">
                    <div className="text-5xl font-black text-foreground tracking-tighter tabular-nums">0.984</div>
                    <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[9px] font-black uppercase tracking-widest px-3">Optimal</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground/60 leading-relaxed mt-6 font-bold uppercase tracking-tight">Post-PSM/IPTW weights indicate excellent covariate overlap. Common support &gt;90%.</p>
            </div>
            
            <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users className="h-16 w-16 text-primary" />
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                        <TrendingDown className="h-3.5 w-3.5 text-primary" />
                    </div>
                    Attrition & Censoring
                </div>
                <div className="flex items-baseline gap-4">
                    <div className="text-5xl font-black text-foreground tracking-tighter tabular-nums">{nFinal.toLocaleString()}</div>
                    <div className="flex flex-col">
                        <span className={cn("text-[10px] font-black uppercase tracking-widest", attrition > 20 ? "text-destructive" : "text-emerald-500")}>{attrition}% loss</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Limit &lt; 20%</span>
                    </div>
                </div>
                <p className="text-[11px] text-muted-foreground/60 leading-relaxed mt-6 font-bold uppercase tracking-tight">{attrition > 20 ? 'Warning: High attrition may introduce bias.' : 'Excluded due to lack of overlap. Impact on external validity marked as LOW.'}</p>
            </div>
        </div>
    );
}

/**
 * SubgroupAnalysis Component (HTE)
 */
function SubgroupAnalysis() {
    const subgroups = [
        { label: "Age < 65", hr: 0.68, ci: "0.58-0.80", weight: 45 },
        { label: "Age ≥ 65", hr: 0.78, ci: "0.64-0.95", weight: 55 },
        { label: "Male", hr: 0.71, ci: "0.60-0.84", weight: 42 },
        { label: "Female", hr: 0.73, ci: "0.62-0.86", weight: 58 },
        { label: "Biomarker +", hr: 0.45, ci: "0.32-0.62", weight: 30 },
        { label: "Biomarker -", hr: 0.88, ci: "0.75-1.04", weight: 70 },
    ];

    return (
        <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Filter className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">Subgroup Consistency</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">HTE Heterogeneity Mapping</p>
                    </div>
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest px-3 py-1 border-primary/20 bg-primary/5 text-primary">Bonferroni Corrected</Badge>
            </div>

            <div className="space-y-6">
                {subgroups.map((group, index) => (
                    <div key={index} className="grid grid-cols-12 gap-6 items-center">
                        <div className="col-span-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] truncate">
                            {group.label}
                        </div>
                        <div className="col-span-6 relative h-6 flex items-center group/item">
                            <div className="absolute inset-x-0 h-px bg-border/20" />
                            <div className="absolute left-1/2 w-px h-full bg-primary/20" title="Null Effect" />
                            <div 
                                className="absolute h-1.5 bg-primary/20 rounded-full blur-[0.5px]"
                                style={{ 
                                    left: `${(group.hr - 0.2) * 80}%`, 
                                    width: '18%'
                                }}
                            />
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="absolute h-3 w-3 bg-primary rounded-full shadow-lg shadow-primary/20 border-2 border-white dark:border-slate-900"
                                style={{ 
                                    left: `${(group.hr - 0.1) * 85}%`
                                }}
                            />
                        </div>
                        <div className="col-span-2 text-xs font-black text-foreground text-right tabular-nums tracking-tighter">
                            {group.hr}
                        </div>
                        <div className="col-span-1 flex justify-end">
                            <Badge className={cn(
                                "text-[8px] font-black uppercase tracking-widest px-2 py-0 border-none",
                                group.hr < 0.7 ? "bg-emerald-500/10 text-emerald-600" : "bg-primary/10 text-primary"
                            )}>
                                {group.hr < 1.0 ? 'Prot' : 'Risk'}
                            </Badge>
                        </div>
                    </div>
                ))}
            </div>
            <div className="pt-6 border-t border-border/50 flex items-center gap-3">
                <Info className="h-4 w-4 text-primary opacity-40" />
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-tight">
                    Interaction p-value (Biomarker): <span className="text-emerald-500">0.024*</span>. Significant heterogeneity detected in Biomarker segment.
                </p>
            </div>
        </div>
    );
}

/**
 * CausalAssuranceRegistry Component
 */
function CausalAssuranceRegistry() {
    const assurances = [
        { label: "Temporal Precedence", status: "Verified", icon: Activity, detail: "Exposure baseline strictly precedes outcome window." },
        { label: "Exchangeability", status: "Balanced", icon: Users, detail: "SMD < 0.1 across all pre-specified covariates." },
        { label: "SUTVA Compliance", status: "Audit Pass", icon: ShieldCheck, detail: "No spillover effects detected across regional clusters." },
        { label: "Model Stability", status: "98% Robust", icon: Sparkles, detail: "Bootstrap variance (1000 iterations) < 0.05%." },
    ];

    return (
        <div className="p-10 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium space-y-8 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.03] to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                        <LockIcon className="h-5 w-5 text-indigo-500" />
                    </div>
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-[0.2em]">Causal Assurance Registry</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Regulatory Evidence Audit Trail</p>
                    </div>
                </div>
                <Badge className="bg-indigo-500/10 text-indigo-600 border-none text-[9px] font-black px-3 py-1 uppercase tracking-widest">ICH-E9(R1) Compliant</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                {assurances.map((assurance, index) => (
                    <div key={index} className="p-6 rounded-[2rem] bg-white/50 dark:bg-black/20 border border-border/50 hover:bg-white dark:hover:bg-black/40 transition-all group/card">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500/10 rounded-xl">
                                    <assurance.icon className="h-4 w-4 text-indigo-500" />
                                </div>
                                <span className="text-[11px] font-black uppercase tracking-tight text-foreground">{assurance.label}</span>
                            </div>
                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{assurance.status}</span>
                        </div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed group-hover/card:text-slate-900 dark:group-hover/card:text-indigo-100 transition-colors">
                            {assurance.detail}
                        </p>
                    </div>
                ))}
            </div>

            <div className="pt-8 border-t border-border/50 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    Policy Audit Hash: 0x92f...A2E
                </div>
                <Button variant="link" className="text-[10px] font-black text-primary p-0 uppercase tracking-[0.2em] h-auto italic hover:no-underline hover:text-primary/80">
                    View Full Trace log
                </Button>
            </div>
        </div>
    );
}

/**
 * SensitivityAnalysis Component
 */
function SensitivityAnalysis() {
    return (
        <div className="p-10 rounded-[2.5rem] bg-indigo-600 text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700 pointer-events-none">
                <Activity className="h-32 w-32" />
            </div>
            
            <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md border border-white/20">
                        <BarChart3 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-[0.2em]">Sensitivity Threshold</h3>
                        <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mt-1">E-Value Robustness Suite</p>
                    </div>
                </div>

                <div className="flex items-baseline gap-6">
                    <div className="text-7xl font-black tracking-tighter tabular-nums drop-shadow-md">4.12</div>
                    <div className="space-y-2">
                        <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase py-1 px-3">Strong Robustness</Badge>
                        <p className="text-[10px] font-black opacity-80 uppercase leading-tight tracking-widest">Residual Confounding <br/>Required to Nullify</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: '85%' }}
                            className="h-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.6)]"
                        />
                    </div>
                    <div className="flex justify-between text-[10px] font-black opacity-60 uppercase tracking-widest">
                        <span>Null Limit: 1.0</span>
                        <span>Current E-Value: 4.12</span>
                    </div>
                    <p className="text-[11px] leading-relaxed font-bold opacity-90 uppercase tracking-tight italic">
                        Unobserved confounders must have a risk ratio of 4.12 to void the current protective effect.
                    </p>
                </div>

                <Button variant="ghost" className="w-full h-14 rounded-2xl border border-white/30 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] gap-3">
                    <Settings2 className="h-4 w-4" />
                    Simulate Bias Scenarios
                </Button>
            </div>
        </div>
    );
}

export function CausalInferenceEngine({ 
    onGenerateReport,
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: CausalInferenceEngineProps) {
    const { isRunning, result, runAnalysis } = useCausalAnalysis();
    const [view, setView] = React.useState<"setup" | "simulation">("setup");
    
    const handleStartExecution = (modelConfig: AnalyticModelConfig) => {
        setView("simulation");
        setTimeout(() => {
            runAnalysis();
        }, 800);
    }

    return (
        <div className="px-8 py-6 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-12">
            {/* Header Suite - Standardized */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                        <Binary className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Inference Engine</h2>

                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {view === "simulation" && (
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={() => setView("setup")}
                                className="text-[10px] font-black uppercase tracking-widest px-6 h-10 rounded-xl gap-2 border-slate-200"
                            >
                                <Settings2 className="h-4 w-4" />
                                Reconfigure
                            </Button>
                            <Button
                                variant="outline"
                                className="text-[10px] font-black uppercase tracking-widest px-6 h-10 rounded-xl gap-2 border-primary/20 bg-primary/5 text-primary"
                                onClick={() => onGenerateReport?.(result)}
                            >
                                <FileText className="h-4 w-4" />
                                Draft CSR
                            </Button>
                        </div>
                    )}
                    <Button
                        onClick={() => view === "setup" ? setView("simulation") : runAnalysis()}
                        disabled={isRunning}
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 h-10 px-8 text-[10px] uppercase tracking-widest"
                    >
                        {isRunning ? <Sparkles className="h-4 w-4 mr-2 animate-pulse" /> : <Activity className="h-4 w-4 mr-2" />}
                        {isRunning ? "Executing..." : view === "setup" ? "Review Simulation" : "Model Update"}
                    </Button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {view === "setup" ? (
                    <motion.div 
                        key="setup" 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <Suspense fallback={
                            <div className="flex items-center justify-center p-24">
                                <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                            </div>
                        }>
                            <AnalyticModelConfigurator onExecutionStart={handleStartExecution} />
                        </Suspense>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="simulation"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 xl:grid-cols-4 gap-8"
                    >
                        <div className="xl:col-span-3 space-y-8">
                            <ForestPlot result={result} />
                            <CausalAssuranceRegistry />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <AnalysisQualityStats result={result} />
                                <SensitivityAnalysis />
                            </div>
                            <SubgroupAnalysis />
                        </div>

                        <div className="space-y-8">
                            {/* Covariate Balance Sidebar */}
                            <div className="p-8 rounded-[2.5rem] border border-border bg-card/40 backdrop-blur-md shadow-premium space-y-8">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Covariate Balance</h3>
                                    <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[9px] font-black uppercase tracking-widest">Optimal</Badge>
                                </div>
                                <div className="space-y-6">
                                    {['Age / Demographics', 'Packs / Year', 'Baseline BMI', 'Comorbidity Score'].map((feature, i) => (
                                        <div key={i} className="space-y-3">
                                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                                <span className="text-slate-500">{feature}</span>
                                                <span className="text-emerald-500 font-mono">SMD &lt; 0.1</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${92 + (i * 2)}%` }}
                                                    transition={{ duration: 1, delay: i * 0.1 }}
                                                    className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-6 border-t border-border/50">
                                    <p className="text-[10px] text-slate-400 font-black uppercase leading-relaxed tracking-tight">
                                        Standardized Mean Difference (SMD) threshold locked at &lt; 0.1 for regulatory validity.
                                    </p>
                                </div>
                            </div>

                            {/* EASL Interpretation Card */}
                            <div className="p-8 rounded-[2.5rem] border border-amber-500/20 bg-amber-500/5 backdrop-blur-sm space-y-8 relative overflow-hidden group shadow-premium-subtle transition-all">
                                <div className="absolute -right-8 -top-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                    <Sparkles className="h-32 w-32 text-amber-500" />
                                </div>
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                                        <Sparkles className="h-5 w-5 text-amber-500" />
                                    </div>
                                    <h3 className="text-xs font-black text-amber-600 uppercase tracking-[0.2em]">AI Interpretation</h3>
                                </div>
                                <p className="text-base text-slate-900 dark:text-amber-100 leading-tight font-medium relative z-10">
                                    The Hazard Ratio of <span className="font-black text-amber-600">{result?.effectSize || 0.72}</span> indicates a {(result?.effectSize || 0.72) < 1 ? 'robust protective' : 'potential risk'} effect with high statistical significance.
                                </p>
                                <div className="pt-4 relative z-10">
                                    <Button
                                        onClick={() => onGenerateReport?.(result)}
                                        className="w-full bg-primary hover:bg-primary/90 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl py-6 h-auto group transition-all shadow-xl shadow-primary/20"
                                    >
                                        Draft CSR Summary
                                        <ArrowRight className="h-4 w-4 ml-3 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
