"use client"

import { memo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Binary, 
    ArrowRight, 
    ShieldCheck, 
    Sparkles, 
    Link, 
    Database, 
    Code2, 
    Activity,
    Lock,
    Settings2,
    CheckCircle2,
    MinusCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AnalyticModelConfig, ModelParameter } from "@/lib/evidence-center/types"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const MOCK_REGISTRY_MODELS: Partial<AnalyticModelConfig>[] = [
    {
        name: "Targeted Maximum Likelihood (TMLE)",
        method: "TMLE",
        description: "Doubly robust estimator; optimal for handling non-linear relationships and high-dimensional confounders.",
        status: "Validated"
    },
    {
        name: "Propensity Matching (PSM)",
        method: "PSM",
        description: "Standard Rubin-Causal model approach for balancing observed baseline characteristics across cohorts.",
        status: "Ready"
    },
    {
        name: "IP Inverse Weighting (IPTW)",
        method: "IPTW",
        description: "Stabilized weights applied to full population to estimate average treatment effects (ATE).",
        status: "Validated"
    }
]

const MOCK_VARIABLES = [
    "Age", "Baseline BMI", "Time from Diagnosis", "Comorbidity Score", 
    "Prior Lines of Treatment", "Biomarker Status (EGFR)", "TNM Stage"
]

export const AnalyticModelConfigurator = memo(function AnalyticModelConfigurator({ 
    onExecutionStart 
}: { 
    onExecutionStart: (config: AnalyticModelConfig) => void 
}) {
    const [selectedMethod, setSelectedMethod] = useState<AnalyticModelConfig["method"]>("TMLE")
    const [confounders, setConfounders] = useState<string[]>(["Age", "Baseline BMI", "Comorbidity Score"])
    const [exposure, setExposure] = useState<string>("Intervention Arm")
    const [outcome, setOutcome] = useState<string>("Overall Survival (OS)")

    const currentModel = MOCK_REGISTRY_MODELS.find(m => m.method === selectedMethod)

    return (
        <div className="space-y-8 pb-20">
            {/* 1. Model Registry Selection */}
            <section className="space-y-4">
                 <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 italic">
                        <Database className="h-3.5 w-3.5" />
                        AI Causal Estimator Registry
                    </h3>
                    <Badge variant="outline" className="text-[10px] font-bold border-indigo-500/30 text-indigo-600 bg-indigo-500/5">
                        <Lock className="h-3 w-3 mr-1" />
                        Validated for FDA Submissions
                    </Badge>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {MOCK_REGISTRY_MODELS.map((model) => (
                        <motion.button
                            key={model.method}
                            whileHover={{ y: -4 }}
                            onClick={() => setSelectedMethod(model.method as any)}
                            className={cn(
                                "text-left p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden group h-full flex flex-col justify-between",
                                selectedMethod === model.method 
                                    ? "border-primary bg-primary/[0.03] shadow-lg ring-1 ring-primary/20" 
                                    : "border-border bg-card hover:border-primary/40"
                            )}
                        >
                            {selectedMethod === model.method && (
                                <div className="absolute top-4 right-4 text-primary">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                            )}
                            <div className="space-y-3">
                                <Badge className="bg-primary/5 text-primary border-none text-[8px] font-black tracking-widest uppercase py-0.5 px-2">
                                    {model.method}
                                </Badge>
                                <h4 className="text-sm font-black text-foreground">{model.name}</h4>
                                <p className="text-xs text-muted-foreground leading-relaxed font-medium line-clamp-2">
                                    {model.description}
                                </p>
                            </div>
                            <div className="pt-4 flex items-center gap-2">
                                 <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{model.status}</span>
                                 <div className="h-0.5 w-8 bg-emerald-500/30 rounded-full" />
                            </div>
                        </motion.button>
                    ))}
                 </div>
            </section>

            {/* 2. Structural Causal Logic (DAG Mapping) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <section className="p-8 rounded-[40px] border border-border bg-slate-50/50 dark:bg-slate-900/50 space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
                                <Settings2 className="h-4 w-4 text-primary" />
                                Structural Configuration (PICO Mapping)
                            </h3>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Logic Synchronized</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {/* Exposure & Outcome */}
                            <div className="space-y-8">
                                <VariableSlot 
                                    label="Exposure (Treatment)" 
                                    value={exposure} 
                                    variant="primary" 
                                    icon={<Activity className="h-3 w-3" />}
                                />
                                <VariableSlot 
                                    label="Outcome (Endpoint)" 
                                    value={outcome} 
                                    variant="indigo" 
                                    icon={<Sparkles className="h-3 w-3" />}
                                />
                            </div>

                            {/* Adjustment Set */}
                            <div className="space-y-4">
                                <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest block mb-4">
                                    Confounding Adjustment Set (Z)
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {confounders.map(c => (
                                        <Badge 
                                            key={c} 
                                            variant="secondary" 
                                            className="rounded-xl px-3 py-1.5 text-[11px] font-bold flex items-center gap-2 group hover:bg-slate-200 transition-colors"
                                        >
                                            {c}
                                            <button onClick={() => setConfounders(prev => prev.filter(v => v !== c))} className="text-muted-foreground/40 hover:text-red-500">
                                                <MinusCircle className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                    <Button variant="ghost" size="sm" className="rounded-xl h-8 border-dashed border-border text-[10px] font-bold text-primary hover:bg-primary/5">
                                        + Add Covariate
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* 3. Logic Preview (Generative) */}
                <div className="space-y-4">
                     <div className="flex items-center justify-between px-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Code2 className="h-3.5 w-3.5" />
                            Execution Preview
                        </h3>
                     </div>
                     <div className="rounded-[32px] border border-border bg-slate-950 p-6 font-mono text-[11px] leading-relaxed relative group shadow-2xl overflow-hidden min-h-[300px]">
                        <div className="absolute top-4 right-4 p-2 bg-white/5 rounded-xl border border-white/10 opacity-40 group-hover:opacity-100 transition-opacity">
                            <Binary className="h-4 w-4 text-emerald-400" />
                        </div>
                        <div className="text-emerald-400/80">
                            # Helix OS Automated Causal Logic <br/>
                            import causallib from 'helix-inference' <br/><br/>
                            <span className="text-blue-400">model</span> = causallib.{selectedMethod}(<br/>
                            &nbsp;&nbsp;learner=causallib.XGBoostLearner(),<br/>
                            &nbsp;&nbsp;effect_type="ATE"<br/>
                            )<br/><br/>
                            <span className="text-purple-400">model.fit</span>(<br/>
                            &nbsp;&nbsp;X=dataset[confounders],<br/>
                            &nbsp;&nbsp;a=dataset[exposure],<br/>
                            &nbsp;&nbsp;y=dataset[outcome]<br/>
                            )<br/><br/>
                            <span className="text-slate-500"># Evaluating Common Support...</span>
                        </div>
                        <div className="absolute bottom-6 left-6 right-6 pt-6 border-t border-white/5 space-y-3">
                             <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-tighter text-slate-500">
                                <span>Complexity: HIGH</span>
                                <span>Estimator: ROBUST</span>
                             </div>
                             <Button 
                                onClick={() => onExecutionStart({
                                    id: "MOD-001",
                                    name: `Causal Inference: ${selectedMethod}`,
                                    description: currentModel?.description || "",
                                    method: selectedMethod,
                                    variables: {
                                        exposure,
                                        outcome,
                                        confounders,
                                        mediators: []
                                    },
                                    parameters: [],
                                    status: "Ready"
                                })}
                                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black h-12 rounded-2xl gap-3 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-xs uppercase"
                             >
                                Execute Model Simulation
                                <ArrowRight className="h-4 w-4" />
                             </Button>
                        </div>
                     </div>
                </div>
            </div>
        </div>
    )
})

function VariableSlot({ label, value, variant, icon }: { label: string, value: string, variant: "primary" | "indigo", icon: React.ReactNode }) {
    return (
        <div className="space-y-4">
             <div className="flex items-center gap-2">
                <div className={cn(
                    "p-1.5 rounded-lg",
                    variant === "primary" ? "bg-primary/10 text-primary" : "bg-indigo-500/10 text-indigo-600"
                )}>
                    {icon}
                </div>
                <label className="text-[11px] font-black text-muted-foreground uppercase tracking-widest block">
                    {label}
                </label>
             </div>
             <div className={cn(
                "p-4 rounded-2xl border flex items-center justify-between transition-all font-bold text-sm",
                variant === "primary" ? "border-primary/20 bg-primary/[0.02] text-primary shadow-sm" : "border-indigo-500/20 bg-indigo-500/[0.02] text-indigo-700 shadow-sm"
             )}>
                {value}
                <button className="text-muted-foreground/30 hover:text-foreground">
                    <Link className="h-3.5 w-3.5" />
                </button>
             </div>
        </div>
    )
}
