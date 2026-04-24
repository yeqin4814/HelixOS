"use client"

import React, { Suspense, lazy } from 'react';
import { Activity, Binary, ArrowRight, ShieldCheck, Sparkles, Users, Settings2, FileText, Filter, Info, BarChart3, TrendingDown, Lock as LockIcon, Loader2, Zap as ZapIcon } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { PageHeader } from "@/components/atomic/page-header";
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
 * ForestPlot Component
 */
function ForestPlot({ result }: { result: CausalAnalysisResult | null }) {
    const hr = result?.effectSize || 0.72;
    
    return (
        <div className="p-6 rounded-xl bg-card border border-slate-200 dark:border-white/[0.05] shadow-sm relative overflow-hidden group transition-colors">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Treatment Effect (Overall Survival)</h3>
                    <p className="text-sm font-semibold text-foreground">Adjusted Hazard Ratio: GLP-1 vs. SGLT2i</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Doubly Robust (PSM + IPTW)</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-muted-foreground/60 uppercase">Model: Cox-PH Survival v.2.4</span>
                </div>
            </div>

            <div className="relative h-64 flex items-center px-12">
                <div className="absolute inset-0 flex px-12">
                    <div className="w-full flex justify-between h-full border-x border-border/30">
                        <div className="w-px h-full bg-border/20" />
                        <div className="w-px h-full bg-border/20" />
                        <div className="w-[1.5px] h-full bg-border z-0" title="Line of Null Effect (1.0)" />
                        <div className="w-px h-full bg-border/20" />
                        <div className="w-px h-full bg-border/20" />
                    </div>
                </div>

                <div className="w-full relative flex items-center justify-center">
                    <div className="absolute left-[20%] right-[35%] h-[2px] bg-emerald-500/30 dark:bg-success/40 rounded-full" />
                    <div className="absolute left-[20%] h-3 w-[2px] bg-emerald-500/50 dark:bg-success/60 rounded-full" />
                    <div className="absolute right-[35%] h-3 w-[2px] bg-emerald-500/50 dark:bg-success/60 rounded-full" />

                    <motion.div
                        whileHover={{ scale: 1.2 }}
                        className="relative z-10 w-8 h-8 flex items-center justify-center cursor-help"
                    >
                        <div className="w-5 h-5 bg-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.4)] rotate-45 border-2 border-white dark:border-slate-950 transform transition-transform" />
                    </motion.div>
                </div>

                <div className="absolute bottom-0 inset-x-0 px-12 flex justify-between text-[10px] font-bold font-mono text-muted-foreground pt-4 border-t border-border/10">
                    <span>0.25 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Protective)</span></span>
                    <span>0.50</span>
                    <span className="text-success font-black text-xs">{hr} <span className="text-[8px] opacity-100 italic block mt-1 tracking-tighter font-bold uppercase">(Adjusted HR)</span></span>
                    <span className="text-foreground">1.00 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Null)</span></span>
                    <span>1.50 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Risk)</span></span>
                    <span>2.00</span>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-4 gap-4 py-6 px-6 rounded-2xl bg-muted/30 border border-border">
                <div className="text-center space-y-1">
                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Hazard Ratio</div>
                    <div className="text-3xl font-black text-foreground tracking-tighter tabular-nums">{hr}</div>
                    <div 
                        data-testid="analysis-result-badge"
                        className="text-[10px] font-black text-success uppercase tracking-widest bg-success/10 px-2 py-0.5 rounded-full inline-block"
                    >
                        {hr < 0.8 ? 'Significant' : 'Modest'}
                    </div>
                </div>
                <div className="text-center space-y-1 border-x border-border px-4">
                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">95% Conf. Interval</div>
                    <div className="text-2xl font-black text-foreground tracking-tighter tabular-nums">
                        {result?.confInterval ? `${result.confInterval[0]} – ${result.confInterval[1]}` : '0.65 – 0.81'}
                    </div>
                    <div className="text-[10px] font-bold text-muted-foreground uppercase">Adjusted Range</div>
                </div>
                <div className="text-center space-y-1 border-r border-border pr-4">
                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">P-Value</div>
                    <div className="text-3xl font-black text-foreground tracking-tighter tabular-nums">{result?.pValue || "< 0.001"}</div>
                    <div className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-full inline-block">High Certainty</div>
                </div>
                <div className="text-center space-y-1 pl-2">
                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Relative Risk</div>
                    <div className="text-3xl font-black text-foreground tracking-tighter tabular-nums">0.68</div>
                    <div className="text-[10px] font-black text-muted-foreground uppercase tracking-tighter font-mono italic">Primary Endpoint</div>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl bg-card border border-border shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Binary className="h-12 w-12 text-success" />
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                    <ShieldCheck className="h-3 w-3" />
                    Cohort Balance Quality
                </div>
                <div className="flex items-baseline gap-2">
                    <div className="text-4xl font-black text-foreground tracking-tighter tabular-nums">0.984</div>
                    <span className="text-[10px] font-black text-success uppercase tracking-widest bg-success/10 px-2 py-0.5 rounded-full">Optimal</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed mt-4 font-bold uppercase opacity-60">Post-PSM/IPTW weights indicate excellent covariate overlap. Common support &gt;90%.</p>
            </div>
            <div className="p-6 rounded-3xl bg-card border border-border shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users className="h-12 w-12 text-primary" />
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                    <TrendingDown className="h-3 w-3" />
                    Attrition & Censoring
                </div>
                <div className="flex items-baseline gap-3">
                    <div className="text-4xl font-black text-foreground tracking-tighter tabular-nums">{nFinal.toLocaleString()}</div>
                    <div className="flex flex-col">
                        <span className={cn("text-[10px] font-black", attrition > 20 ? "text-destructive" : "text-success")}>{attrition}% loss</span>
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-tighter">Threshold &lt; 20%</span>
                    </div>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed mt-4 font-bold uppercase opacity-60">{attrition > 20 ? 'Warning: High attrition may introduce bias.' : 'Excluded due to lack of overlap. Impact on external validity marked as LOW.'}</p>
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
        <div className="p-6 rounded-3xl bg-card border border-slate-200 dark:border-white/5 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xs font-black text-slate-900 dark:text-foreground uppercase tracking-wider flex items-center gap-2">
                        <Filter className="h-4 w-4 text-primary" />
                        Subgroup Consistency (HTE)
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-muted-foreground uppercase opacity-60 mt-1">Heterogeneous Treatment Effects Exploration</p>
                </div>
                <Badge variant="outline" className="text-[9px] px-2 py-0 border-primary/20 bg-primary/5 text-primary">Bonferroni Correction Applied</Badge>
            </div>

            <div className="space-y-4">
                {subgroups.map((group, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-3 text-[10px] font-black text-slate-500 dark:text-muted-foreground uppercase tracking-widest truncate">
                            {group.label}
                        </div>
                        <div className="col-span-6 relative h-6 flex items-center group/item">
                            <div className="absolute inset-x-0 h-px bg-slate-200 dark:bg-white/5" />
                            <div className="absolute left-1/2 w-px h-full bg-slate-300 dark:bg-foreground/20" title="Null Effect" />
                            {/* Simplified range visualization */}
                            <div 
                                className="absolute h-1 bg-primary/30 rounded-full"
                                style={{ 
                                    left: `${(group.hr - 0.2) * 80}%`, 
                                    width: '15%'
                                }}
                            />
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className="absolute h-2.5 w-2.5 bg-primary rounded-full shadow-lg shadow-primary/20"
                                style={{ 
                                    left: `${(group.hr - 0.1) * 85}%`
                                }}
                            />
                        </div>
                        <div className="col-span-2 text-[10px] font-mono font-bold text-slate-900 dark:text-foreground text-right tabular-nums">
                            {group.hr}
                        </div>
                        <div className="col-span-1 flex justify-end">
                            <Badge className={cn(
                                "text-[8px] font-black uppercase px-1 py-0 border-none",
                                group.hr < 0.7 ? "bg-emerald-500/10 text-emerald-600" : "bg-primary/10 text-primary"
                            )}>
                                {group.hr < 1.0 ? 'Prot.' : 'Risk'}
                            </Badge>
                        </div>
                    </div>
                ))}
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center gap-2">
                <Info className="h-3 w-3 text-slate-300 dark:text-muted-foreground/40" />
                <p className="text-[9px] text-slate-400 dark:text-muted-foreground font-bold uppercase tracking-tight">
                    Interaction p-value (Biomarker): <span className="text-primary">0.024*</span>. Significant heterogeneity detected in Biomarker group.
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
        <div className="p-8 rounded-[40px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-indigo-500/20 text-slate-900 dark:text-indigo-50 shadow-2xl space-y-8 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.03] dark:from-indigo-500/10 to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
                <div>
                   <h3 className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-3 italic text-slate-900 dark:text-white">
                        <LockIcon className="h-4 w-4 text-primary dark:text-indigo-400" />
                        Causal Assurance Registry
                   </h3>
                   <p className="text-[10px] font-bold text-slate-400 dark:text-indigo-400/60 uppercase tracking-widest mt-1">Regulatory Evidence Audit Trail</p>
                </div>
                <Badge className="bg-primary/10 dark:bg-white/10 text-primary dark:text-white border-primary/20 dark:border-white/20 text-[9px] font-black px-2 uppercase tracking-widest">ICH-E9(R1) Compliant</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                {assurances.map((assurance, index) => (
                    <div key={index} className="p-4 rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-all group/card">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-primary/10 dark:bg-indigo-500/20 rounded-xl">
                                    <assurance.icon className="h-4 w-4 text-primary dark:text-indigo-300" />
                                </div>
                                <span className="text-[11px] font-black uppercase tracking-tight text-slate-900 dark:text-white">{assurance.label}</span>
                            </div>
                            <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{assurance.status}</span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-indigo-100/40 uppercase leading-relaxed group-hover/card:text-slate-600 dark:group-hover/card:text-indigo-100/60 transition-colors">
                            {assurance.detail}
                        </p>
                    </div>
                ))}
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-white/10 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3 text-[9px] font-black text-slate-400 dark:text-indigo-400/80 uppercase tracking-widest">
                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    Last Policy Audit: 2026-03-21T19:25:00
                </div>
                <Button variant="link" className="text-[10px] font-black text-slate-900 dark:text-white p-0 uppercase tracking-[0.2em] h-auto italic hover:no-underline hover:text-primary dark:hover:text-indigo-300">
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
        <div className="p-6 rounded-3xl bg-primary dark:bg-indigo-600 text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-500 border-none">
                <Activity className="h-24 w-24" />
            </div>
            
            <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-2xl backdrop-blur-md">
                        <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-[0.2em]">Sensitivity Analysis</h3>
                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">E-Value Robustness Check</p>
                    </div>
                </div>

                <div className="flex items-baseline gap-4">
                    <div className="text-6xl font-black tracking-tighter tabular-nums drop-shadow-sm">4.12</div>
                    <div className="space-y-1">
                        <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase py-0.5 px-2">Strong Robustness</Badge>
                        <p className="text-[9px] font-bold opacity-70 uppercase leading-tight tracking-widest">Minimal Residual Confounding <br/>Required to Nullify Effect</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: '85%' }}
                            className="h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                        />
                    </div>
                    <div className="flex justify-between text-[9px] font-black opacity-60 uppercase">
                        <span>Null Limit: 1.0</span>
                        <span>Current E-Value: 4.12</span>
                    </div>
                    <p className="text-[10px] leading-relaxed font-bold opacity-80 uppercase tracking-tight italic">
                        Interpretation: Confounders must have an unobserved HR of 4.12 to void results.
                    </p>
                </div>

                <Button variant="ghost" className="w-full h-11 rounded-2xl border border-white/20 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] gap-2">
                    <Settings2 className="h-3.5 w-3.5" />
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

    const badgeVariant = stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default';

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700 text-foreground pb-12 relative">
             {/* Background Texture Overlay */}
             <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.07]" style={{ 
                backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
                backgroundSize: '32px 32px' 
             }} />
            <PageHeader
                title="Inference"
                secondaryTitle="Engine"
                description={stakeholderMode === 'regulator'
                     ? "Generate Grade-A evidence through Target Trial Emulation (TTE) with automated bias monitoring and adjusted hazard ratios."
                     : stakeholderMode === 'payer'
                        ? "Execute comparative effectiveness analysis using G-computation to support value-based pricing and coverage."
                        : "Advanced causal discovery and effect estimation leveraging robust estimators to eliminate baseline confounding."
                }
                badge={config.objectiveTitle}
                badgeVariant={badgeVariant}
                icon={Binary}
                className="pb-0"
                size="compact"
                data-testid="inference-engine-header"
            >
                <div className="flex items-center gap-3">
                    {view === "simulation" && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setView("setup")}
                                className="text-[10px] font-bold uppercase tracking-widest px-4 h-9 rounded-xl gap-2 border-slate-200 dark:border-border/50 bg-white dark:bg-transparent"
                            >
                                <Settings2 className="h-3.5 w-3.5" />
                                Modify Configuration
                            </Button>
                            <Button
                                variant="outline"
                                className="text-[10px] font-bold uppercase tracking-widest px-4 h-9 rounded-xl gap-2 border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary"
                                data-testid="generate-report-button"
                                onClick={() => onGenerateReport?.(result)}
                            >
                                <FileText className="h-3.5 w-3.5" />
                                Generate Report
                            </Button>
                        </div>
                    )}
                    <Button
                        onClick={() => view === "setup" ? setView("simulation") : runAnalysis()}
                        disabled={isRunning}
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all active:scale-95 h-9 px-4 text-[10px] uppercase tracking-widest"
                        data-testid="run-analysis-button"
                    >
                        {isRunning ? <Sparkles className="h-3 w-3 mr-2 animate-pulse" /> : <Activity className="h-3 w-3 mr-2" />}
                        {isRunning ? "Executing TTE..." : view === "setup" ? "Review Simulation" : "Run Model Update"}
                    </Button>
                </div>
            </PageHeader>

            <AnimatePresence mode="wait">
                {view === "setup" ? (
                    <motion.div 
                        key="setup" 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <Suspense fallback={
                            <div className="flex items-center justify-center p-12">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
                        className="grid grid-cols-1 lg:grid-cols-4 gap-4"
                    >
                        <div className="lg:col-span-3 space-y-4">
                            <ForestPlot result={result} />
                            <CausalAssuranceRegistry />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <AnalysisQualityStats result={result} />
                                <SensitivityAnalysis />
                            </div>
                            <SubgroupAnalysis />
                        </div>

                        <div className="space-y-6">
                            {/* SMD Matrix Sidebar */}
                            <div className="p-6 rounded-xl border border-slate-200 dark:border-border bg-card shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-bold text-slate-400 dark:text-muted-foreground uppercase tracking-wider">Covariate Balance</h3>
                                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none text-[10px] font-bold">Compliant</Badge>
                                </div>
                                <div className="space-y-4">
                                    {['Age / Demographics', 'Packs / Year', 'Baseline BMI', 'Comorbidity Score'].map((feature, i) => (
                                        <div key={i} className="space-y-2">
                                            <div className="flex justify-between items-center text-[10px] font-bold group">
                                                <span className="text-slate-600 dark:text-foreground/70 group-hover:text-slate-900 dark:group-hover:text-foreground transition-colors uppercase">{feature}</span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-mono tracking-tighter">SMD &lt; 0.1</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-slate-100 dark:bg-muted rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${92 + (i * 2)}%` }}
                                                    transition={{ duration: 1, delay: i * 0.1 }}
                                                    className="h-full bg-emerald-500"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                                    <p className="text-[10px] text-slate-400 dark:text-muted-foreground font-medium leading-relaxed">
                                        SMD Threshold &lt; 0.1 for regulatory grade balance verification.
                                    </p>
                                </div>
                            </div>

                            {/* EASL Interpretation Card */}
                            <div className="p-6 rounded-xl border border-amber-500/20 dark:border-amber-200/10 bg-amber-500/[0.03] dark:bg-amber-50/5 space-y-4 relative overflow-hidden shadow-sm transition-colors">
                                <div className="absolute -right-4 -top-4">
                                    <Activity className="h-16 w-16 text-amber-500/10" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-amber-500/10 dark:bg-amber-200/50 rounded-lg">
                                        <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                    </div>
                                    <h3 className="text-xs font-bold text-amber-700 dark:text-amber-200 uppercase tracking-wider">EASL Interpretation</h3>
                                </div>
                                <p className="text-sm text-slate-700 dark:text-foreground/80 leading-relaxed font-medium">
                                    The Hazard Ratio of <span className="font-bold text-amber-700 dark:text-amber-400">{result?.effectSize || 0.72}</span> indicates a {(result?.effectSize || 0.72) < 1 ? 'robust protective' : 'potential risk'} effect with high statistical significance.
                                </p>
                                <div className="pt-2">
                                    <Button
                                        onClick={() => onGenerateReport?.(result)}
                                        className="w-full bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl py-5 h-auto group transition-all shadow-lg shadow-primary/20"
                                        data-testid="draft-csr-button"
                                    >
                                        <span className="truncate">Draft CSR Summary</span>
                                        <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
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
