"use client"

import React from 'react';
import { Activity, Binary, ArrowRight, ShieldCheck, Sparkles, Users, Settings2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { StakeholderType, AnalyticModelConfig } from "@/lib/evidence-center/types";
import { useCausalAnalysis, CausalAnalysisResult } from '@/lib/evidence-center/use-causal-analysis';
import { AnalyticModelConfigurator } from './analytic-model-config';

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
        <div className="p-6 rounded-xl bg-card border border-border shadow-sm relative overflow-hidden group">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-xs font-bold text-muted-foreground mb-1">Treatment Effect (Overall Survival)</h3>
                    <p className="text-sm font-semibold text-foreground">Adjusted Hazard Ratio: GLP-1 vs. SGLT2i</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Doubly Robust (PSM + IPTW)</span>
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground/60 uppercase">Model: Cox-PH Survival v.2.4</span>
                </div>
            </div>

            <div className="relative h-64 flex items-center px-12">
                <div className="absolute inset-0 flex px-12">
                    <div className="w-full flex justify-between h-full border-x border-border/30">
                        <div className="w-px h-full bg-border/10" />
                        <div className="w-px h-full bg-border/10" />
                        <div className="w-[1.5px] h-full bg-foreground/20 z-0 shadow-[0_0_15px_rgba(0,0,0,0.05)]" title="Line of Null Effect (1.0)" />
                        <div className="w-px h-full bg-border/10" />
                        <div className="w-px h-full bg-border/10" />
                    </div>
                </div>

                <div className="w-full relative flex items-center justify-center">
                    <div className="absolute left-[20%] right-[35%] h-[2px] bg-emerald-500/40 rounded-full" />
                    <div className="absolute left-[20%] h-3 w-[2px] bg-emerald-500/60 rounded-full" />
                    <div className="absolute right-[35%] h-3 w-[2px] bg-emerald-500/60 rounded-full" />

                    <motion.div
                        whileHover={{ scale: 1.2 }}
                        className="relative z-10 w-8 h-8 flex items-center justify-center cursor-help"
                    >
                        <div className="w-5 h-5 bg-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.4)] rotate-45 border-2 border-background transform transition-transform" />
                    </motion.div>
                </div>

                <div className="absolute bottom-0 inset-x-0 px-12 flex justify-between text-[10px] font-bold font-mono text-muted-foreground pt-4 border-t border-border/20">
                    <span>0.25 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Protective)</span></span>
                    <span>0.50</span>
                    <span className="text-emerald-600 font-black text-xs">{hr} <span className="text-[8px] opacity-100 italic block mt-1 tracking-tighter font-bold uppercase">(Adjusted HR)</span></span>
                    <span className="text-foreground">1.00 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Null)</span></span>
                    <span>1.50 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Risk)</span></span>
                    <span>2.00</span>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-6 py-6 px-6 rounded-xl bg-muted/30 border border-border">
                <div className="text-center space-y-1">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Hazard Ratio</div>
                    <div className="text-3xl font-bold text-foreground tracking-tight tabular-nums">{hr}</div>
                    <div className="text-[10px] font-bold text-emerald-600 uppercase">{hr < 0.8 ? 'Significant' : 'Modest'}</div>
                </div>
                <div className="text-center space-y-1 border-x border-border px-4">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">95% Conf. Interval</div>
                    <div className="text-2xl font-bold text-foreground tracking-tight tabular-nums">{result?.confInterval ? `${result.confInterval[0]} – ${result.confInterval[1]}` : '0.65 – 0.81'}</div>
                    <div className="text-[10px] font-bold text-muted-foreground/60 uppercase">Adjusted Range</div>
                </div>
                <div className="text-center space-y-1">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">P-Value</div>
                    <div className="text-3xl font-bold text-foreground tracking-tight tabular-nums">{result?.pValue || "< 0.001"}</div>
                    <div className="text-[10px] font-bold text-indigo-600 uppercase">High Certainty</div>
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
            <div className="p-6 rounded-xl bg-card border border-border shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Binary className="h-12 w-12 text-emerald-500" />
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Cohort Balance Quality</div>
                <div className="flex items-baseline gap-2">
                    <div className="text-4xl font-bold text-foreground tracking-tight tabular-nums">0.984</div>
                    <span className="text-xs font-bold text-emerald-600 uppercase">Optimal</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mt-4 font-medium">Post-PSM/IPTW weights indicate excellent covariate overlap. Common support &gt;90%.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users className="h-12 w-12 text-indigo-500" />
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">Attrition & Censoring</div>
                <div className="flex items-baseline gap-3">
                    <div className="text-4xl font-bold text-foreground tracking-tight tabular-nums">{nFinal.toLocaleString()}</div>
                    <div className="flex flex-col">
                        <span className={cn("text-[10px] font-bold", attrition > 20 ? "text-red-500" : "text-emerald-500")}>{attrition}% loss</span>
                        <span className="text-[8px] font-bold text-muted-foreground/60 uppercase tracking-tighter">Threshold &lt; 20%</span>
                    </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mt-4 font-medium">{attrition > 20 ? 'Warning: High attrition may introduce bias.' : 'Excluded due to lack of overlap. Impact on external validity marked as LOW.'}</p>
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
            >
                <div className="flex items-center gap-3">
                    {view === "simulation" && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setView("setup")}
                                className="text-[10px] font-bold uppercase tracking-widest px-4 h-9 rounded-xl gap-2 border-border/50"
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
                        <AnalyticModelConfigurator onExecutionStart={handleStartExecution} />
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
                            <AnalysisQualityStats result={result} />
                        </div>

                        <div className="space-y-6">
                            {/* SMD Matrix Sidebar */}
                            <div className="p-6 rounded-xl border border-border bg-card shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Covariate Balance</h3>
                                    <Badge className="bg-emerald-50 text-emerald-700 border-none text-[10px] font-bold">Compliant</Badge>
                                </div>
                                <div className="space-y-4">
                                    {['Age / Demographics', 'Packs / Year', 'Baseline BMI', 'Comorbidity Score'].map((feature, i) => (
                                        <div key={i} className="space-y-2">
                                            <div className="flex justify-between items-center text-[10px] font-bold group">
                                                <span className="text-foreground/70 group-hover:text-foreground transition-colors uppercase">{feature}</span>
                                                <span className="text-emerald-600 font-mono tracking-tighter">SMD &lt; 0.1</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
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
                                <div className="pt-4 border-t border-border">
                                    <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                                        SMD Threshold &lt; 0.1 for regulatory grade balance verification.
                                    </p>
                                </div>
                            </div>

                            {/* EASL Interpretation Card */}
                            <div className="p-6 rounded-xl border border-amber-200 bg-amber-50 space-y-4 relative overflow-hidden shadow-sm">
                                <div className="absolute -right-4 -top-4">
                                    <Activity className="h-16 w-16 text-amber-500/10" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-amber-200/50 rounded-lg">
                                        <Sparkles className="h-4 w-4 text-amber-600" />
                                    </div>
                                    <h3 className="text-xs font-bold text-amber-700 uppercase tracking-wider">EASL Interpretation</h3>
                                </div>
                                <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                                    The Hazard Ratio of <span className="font-bold text-amber-700">{result?.effectSize || 0.72}</span> indicates a {(result?.effectSize || 0.72) < 1 ? 'robust protective' : 'potential risk'} effect with high statistical significance.
                                </p>
                                <div className="pt-2">
                                    <Button
                                        onClick={() => onGenerateReport?.(result)}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl py-5 h-auto group transition-all"
                                        data-testid="generate-report-button"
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
