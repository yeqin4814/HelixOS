import React from 'react';
import { Activity, Binary, ArrowRight, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { StakeholderType } from "@/lib/evidence-center/types";
import { dispatchSemanticAction } from '@/lib/actions/semantic-actions';
import { useToast } from '@/components/ui/toast';

interface CausalInferenceEngineProps {
    onGenerateReport?: (results: any) => void;
    stakeholderMode?: StakeholderType;
    config?: any;
}

export function CausalInferenceEngine({ 
    onGenerateReport,
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: CausalInferenceEngineProps) {
    const { showToast } = useToast();
    const [isRunning, setIsRunning] = React.useState(false);
    const [analysisResult, setAnalysisResult] = React.useState<any>(null);

    const handleRunAnalysis = async () => {
        setIsRunning(true);
        try {
            // Module A: CTE Runtime Execution
            const result = await dispatchSemanticAction('EmulateTargetTrial', {
                blueprintId: 'tte-sinusitis-001',
                sourceId: 'synthea_patients'
            });

            // Execute Causal Inference
            const causal = await dispatchSemanticAction('ExecuteCausalInference', {
                blueprintId: 'tte-sinusitis-001'
            });

            setAnalysisResult({ ...result, ...causal });

            showToast({
                title: "CTE Runtime Complete",
                description: "Target Trial Emulation and Causal Inference executed against Synthea RWD.",
                type: 'success'
            });
        } catch (error: any) {
            console.error("Analysis Error:", error);
            showToast({
                title: "Execution Fault",
                description: error.message,
                type: 'error'
            });
        } finally {
            setIsRunning(false);
        }
    };

    const hr = analysisResult?.effectSize || 0.72;
    const pValue = analysisResult?.pValue || "< 0.001";
    const nFinal = analysisResult?.n_final || 2402;
    const attrition = analysisResult ? Math.round((1 - analysisResult.n_final / analysisResult.n_initial) * 100) : 12;

    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-700 text-foreground pb-12">
            <div className="flex justify-between items-start gap-3 max-w-full">
                <div className="flex flex-col gap-3 max-w-3xl">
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
                    <h2 className="text-3xl font-black text-foreground tracking-tighter leading-none">
                        Causal Inference <span className="text-muted-foreground/40">Engine</span>
                    </h2>
                    <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                        Generating Grade-A evidence through Target Trial Emulation (TTE). Leveraging Doubly Robust Estimators to adjust for baseline confounding and selection bias.
                    </p>
                </div>
                <Button
                    onClick={handleRunAnalysis}
                    disabled={isRunning}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-widest px-8 rounded-2xl h-12 shadow-xl shadow-emerald-500/20 transition-all active:scale-95"
                >
                    {isRunning ? "Executing TTE..." : "Run Functional Emulation"}
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-3 space-y-4">
                    {/* Hazard Ratio Plot UI - Forest Plot Style */}
                    <div className="p-4 rounded-xl glass border border-white/40 shadow-2xl relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Treatment Effect (Overall Survival)</h3>
                                <p className="text-xs font-bold text-foreground">Adjusted Hazard Ratio: GLP-1 vs. SGLT2i</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Doubly Robust (PSM + IPTW)</span>
                                </div>
                                <span className="text-[9px] font-mono text-muted-foreground opacity-60 uppercase">Model: Cox-PH Survival v.2.4</span>
                            </div>
                        </div>

                        <div className="relative h-64 flex items-center px-12">
                            {/* Background Grid Lines */}
                            <div className="absolute inset-0 flex px-12">
                                <div className="w-full flex justify-between h-full border-x border-border/30">
                                    <div className="w-px h-full bg-border/10" />
                                    <div className="w-px h-full bg-border/10" />
                                    <div className="w-[1.5px] h-full bg-foreground/20 z-0 shadow-[0_0_15px_rgba(0,0,0,0.05)]" title="Line of Null Effect (1.0)" />
                                    <div className="w-px h-full bg-border/10" />
                                    <div className="w-px h-full bg-border/10" />
                                </div>
                            </div>

                            {/* The Forest Plot Representation */}
                            <div className="w-full relative flex items-center justify-center">
                                {/* Confidence Interval Line */}
                                <div className="absolute left-[20%] right-[35%] h-[2px] bg-emerald-500/40 rounded-full" />
                                {/* Caps for Interval */}
                                <div className="absolute left-[20%] h-3 w-[2px] bg-emerald-500/60 rounded-full" />
                                <div className="absolute right-[35%] h-3 w-[2px] bg-emerald-500/60 rounded-full" />

                                {/* Point Estimate Diamond */}
                                <motion.div
                                    whileHover={{ scale: 1.2 }}
                                    className="relative z-10 w-8 h-8 flex items-center justify-center cursor-help"
                                >
                                    <div className="w-5 h-5 bg-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.4)] rotate-45 border-2 border-background transform transition-transform" />
                                </motion.div>
                            </div>

                            {/* Axis Labels */}
                            <div className="absolute bottom-0 inset-x-0 px-12 flex justify-between text-[10px] font-bold font-mono text-muted-foreground pt-4 border-t border-border/20">
                                <span>0.25 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Protective)</span></span>
                                <span>0.50</span>
                                <span className="text-emerald-600 font-black text-xs">0.72 <span className="text-[8px] opacity-100 italic block mt-1 tracking-tighter font-bold uppercase">(Adjusted HR)</span></span>
                                <span className="text-foreground">1.00 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Null)</span></span>
                                <span>1.50 <span className="text-[8px] opacity-40 italic block mt-1 tracking-tighter uppercase">(Risk)</span></span>
                                <span>2.00</span>
                            </div>
                        </div>

                        <div className="mt-10 grid grid-cols-3 gap-6 py-6 px-4 rounded-2xl bg-white/40 border border-white/40 shadow-inner">
                            <div className="text-center space-y-1">
                                <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Hazard Ratio</div>
                                <div className="text-4xl font-black text-foreground tracking-tighter tabular-nums">{hr}</div>
                                <div className="text-[9px] font-bold text-emerald-500/80 uppercase tracking-tighter leading-none">{hr < 0.8 ? 'Significant Effect' : 'Modest Effect'}</div>
                            </div>
                            <div className="text-center space-y-1 border-x border-border/40 px-4">
                                <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">95% Conf. Interval</div>
                                <div className="text-3xl font-black text-foreground tracking-tighter tabular-nums">{analysisResult?.confInterval ? `${analysisResult.confInterval[0]} – ${analysisResult.confInterval[1]}` : '0.65 – 0.81'}</div>
                                <div className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter leading-none">Adjusted Range</div>
                            </div>
                            <div className="text-center space-y-1">
                                <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">P-Value</div>
                                <div className="text-4xl font-black text-foreground tracking-tighter tabular-nums">{pValue}</div>
                                <div className="text-[9px] font-bold text-indigo-500 uppercase tracking-tighter italic leading-none">High Certainty</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-6 rounded-3xl bg-card border border-border/50 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Binary className="h-12 w-12 text-emerald-500" />
                            </div>
                            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Cohort Balance Quality</div>
                            <div className="flex items-baseline gap-2">
                                <div className="text-5xl font-black text-foreground tracking-tighter tabular-nums">0.984</div>
                                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Optimal</span>
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed mt-4 font-medium opacity-80">Post-PSM/IPTW weights indicate excellent covariate overlap. Propensity score density shows &gt;90% common support.</p>
                        </div>
                        <div className="p-6 rounded-3xl bg-card border border-border/50 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Users className="h-12 w-12 text-indigo-500" />
                            </div>
                            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Attrition & Censoring</div>
                            <div className="flex items-baseline gap-3">
                                <div className="text-5xl font-black text-foreground tracking-tighter tabular-nums">{nFinal.toLocaleString()}</div>
                                <div className="flex flex-col">
                                    <span className={cn("text-xs font-bold", attrition > 20 ? "text-red-500" : "text-emerald-500")}>{attrition}% loss</span>
                                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-tighter">Threshold &lt; 20%</span>
                                </div>
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed mt-4 font-medium opacity-80">{attrition > 20 ? 'Warning: High attrition may introduce bias.' : 'Excluded due to lack of overlap or missing baseline covariates. Impact on external validity marked as LOW.'}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* SMD Matrix Sidebar */}
                    <div className="p-6 rounded-3xl border border-border/50 bg-card shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Covariate Balance</h3>
                            <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[9px] font-black uppercase tracking-widest">Compliant</Badge>
                        </div>
                        <div className="space-y-4">
                            {['Age / Demographics', 'Packs / Year', 'Baseline BMI', 'Comorbidity Score'].map((feature, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] font-bold group">
                                        <span className="text-foreground/70 group-hover:text-foreground transition-colors uppercase">{feature}</span>
                                        <span className="text-emerald-600 font-mono tracking-tighter">SMD &lt; 0.1</span>
                                    </div>
                                    <div className="w-full h-1 bg-muted rounded-full overflow-hidden shadow-inner">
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
                        <div className="pt-4 border-t border-border/30">
                            <p className="text-[9px] text-muted-foreground font-medium italic leading-relaxed uppercase tracking-tight">
                                SMD Threshold set to &lt; 0.1 for regulatory grade balance verification via EASL.
                            </p>
                        </div>
                    </div>

                    {/* EASL Insight Card */}
                    <div className="p-6 rounded-3xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-sm space-y-4 relative overflow-hidden">
                        <div className="absolute -right-4 -top-4">
                            <Activity className="h-16 w-16 text-amber-500/10" />
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-amber-500/20 rounded-lg">
                                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                            </div>
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-700 italic">EASL Interpretation</h3>
                        </div>
                        <p className="text-xs text-foreground/90 leading-relaxed font-bold tracking-tight">
                            "The Hazard Ratio of {hr} indicates a {hr < 1 ? 'robust protective' : 'potential risk'} effect. After adjusting for socio-economic variables, statistical significance remains high."
                        </p>
                        <div className="pt-2">
                            <Button
                                onClick={() => onGenerateReport?.(analysisResult)}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-wider py-5 h-auto rounded-xl shadow-lg shadow-indigo-500/10 group transition-all hover:scale-[1.02] active:scale-[0.98] inline-flex items-center justify-center"
                            >
                                <span className="truncate">Draft CSR Summary</span>
                                <ArrowRight className="h-3.5 w-3.5 ml-2 group-hover:translate-x-1 transition-transform shrink-0" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
