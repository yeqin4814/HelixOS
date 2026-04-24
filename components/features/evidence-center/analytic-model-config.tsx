"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
    Binary, 
    ArrowRight, 
    ShieldCheck, 
    Sparkles, 
    Link, 
    Database, 
    Code2, 
    Activity,
    Lock as LockIcon,
    Settings2,
    CheckCircle2,
    CheckCircle2 as CheckCircleIcon,
    MinusCircle,
    GitBranch,
    ShieldAlert,
    Info,
    ArrowRightCircle,
    Zap as ZapIcon
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AnalyticModelConfig } from "@/lib/evidence-center/types"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"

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

function VariableSlot({ 
    label, 
    value, 
    variant, 
    icon,
    className
}: { 
    label: string, 
    value: string, 
    variant: "primary" | "indigo" | "amber" | "emerald", 
    icon: React.ReactNode,
    className?: string
}) {
    const variantStyles = {
        primary: "border-primary/20 bg-primary/[0.02] text-primary dark:text-primary",
        indigo: "border-indigo-500/20 bg-indigo-500/[0.02] text-indigo-700 dark:text-indigo-400",
        amber: "border-warning/20 bg-warning/[0.02] text-amber-700 dark:text-amber-500",
        emerald: "border-success/20 bg-success/[0.02] text-emerald-700 dark:text-emerald-500",
    };

    return (
        <div className={cn("space-y-4", className)}>
             <div className="flex items-center gap-2">
                <div className={cn(
                    "p-1.5 rounded-lg",
                    variant === "primary" ? "bg-primary/10 text-primary" : 
                    variant === "indigo" ? "bg-indigo-500/10 text-indigo-600" :
                    variant === "amber" ? "bg-warning/10 text-amber-600" :
                    "bg-success/10 text-emerald-600"
                )}>
                    {icon}
                </div>
                <label className="text-[10px] font-black text-slate-400 dark:text-muted-foreground uppercase tracking-widest block">
                    {label}
                </label>
             </div>
             <div className={cn(
                "p-4 rounded-2xl border flex items-center justify-between transition-all font-black text-xs uppercase tracking-tight",
                variantStyles[variant],
                "shadow-sm"
             )}>
                {value}
                <button className="text-slate-400 dark:text-muted-foreground/30 hover:text-slate-900 dark:hover:text-foreground">
                    <Link className="h-3.5 w-3.5" />
                </button>
             </div>
        </div>
    )
}

/**
 * CausalDAG Component - Interactive Structural Causal Model visualization
 */
function CausalDAG({ 
    exposure, 
    outcome, 
    confounders 
}: { 
    exposure: string, 
    outcome: string, 
    confounders: string[] 
}) {
    return (
        <div className="relative h-64 w-full bg-slate-50 dark:bg-slate-950/40 rounded-[32px] border border-slate-200 dark:border-white/5 overflow-hidden flex items-center justify-center group transition-colors">
            <div className="absolute inset-0 opacity-[0.05] dark:opacity-20 pointer-events-none" style={{ 
                backgroundImage: `radial-gradient(circle at 10px 10px, currentColor 1px, transparent 0)`,
                backgroundSize: '24px 24px' 
            }} />
            
            <div className="relative flex items-center gap-24 z-10 w-full px-20 justify-between">
                {/* Confounders (Z Set) */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
                    <div className="flex gap-2">
                        {confounders.slice(0, 3).map((c, i) => (
                            <motion.div 
                                key={c}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black text-[10px] shadow-sm dark:shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                                title={c}
                            >
                                Z{i+1}
                            </motion.div>
                        ))}
                        {confounders.length > 3 && (
                            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-indigo-500/10 flex items-center justify-center text-indigo-400/40 font-black text-[10px]">
                                +{confounders.length - 3}
                            </div>
                        )}
                    </div>
                    <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest whitespace-nowrap bg-indigo-500/5 px-2 py-0.5 rounded-full">Adjustment Set (Z)</span>
                </div>

                {/* Arrows for Z to A and Z to Y */}
                <svg className="absolute inset-x-0 top-6 h-32 w-full pointer-events-none overflow-visible">
                    <defs>
                        <marker id="arrowhead-indigo" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
                            <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" className="text-indigo-500/30" />
                        </marker>
                    </defs>
                    <path d="M 50% 10 L 15% 90" className="stroke-indigo-500/30" strokeWidth="1.5" fill="none" strokeDasharray="6 4" markerEnd="url(#arrowhead-indigo)" />
                    <path d="M 50% 10 L 85% 90" className="stroke-indigo-500/30" strokeWidth="1.5" fill="none" strokeDasharray="6 4" markerEnd="url(#arrowhead-indigo)" />
                </svg>

                {/* Exposure (A) */}
                <div className="flex flex-col items-center gap-3 relative">
                    <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="w-16 h-16 rounded-[24px] bg-white dark:bg-slate-900 border-2 border-primary flex items-center justify-center text-primary font-black text-lg shadow-lg dark:shadow-[0_0_35px_rgba(var(--primary),0.3)] z-10"
                    >
                        A
                    </motion.div>
                    <div className="text-center group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest block">Exposure</span>
                        <span className="text-[8px] font-bold text-slate-400 dark:text-muted-foreground/60 uppercase max-w-[80px] line-clamp-1">{exposure}</span>
                    </div>
                </div>

                {/* Main Causal Path A -> Y */}
                <div className="flex-1 relative flex items-center px-4">
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-primary/20 via-primary/40 to-emerald-500/40 rounded-full" />
                    <motion.div 
                        initial={{ left: "0%" }}
                        animate={{ left: "100%" }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 top-1/2 pointer-events-none"
                    >
                        <ZapIcon className="h-4 w-4 text-emerald-400 fill-emerald-400 blur-[2px] opacity-40" />
                        <ZapIcon className="h-4 w-4 text-emerald-400 absolute inset-0" />
                    </motion.div>
                </div>

                {/* Outcome (Y) */}
                <div className="flex flex-col items-center gap-3 relative">
                    <motion.div 
                        whileHover={{ scale: 1.1, rotate: -5 }}
                        className="w-16 h-16 rounded-[24px] bg-white dark:bg-slate-900 border-2 border-success flex items-center justify-center text-success font-black text-lg shadow-lg dark:shadow-[0_0_35px_rgba(16,185,129,0.3)] z-10"
                    >
                        Y
                    </motion.div>
                    <div className="text-center">
                        <span className="text-[10px] font-black text-success uppercase tracking-widest block">Outcome</span>
                        <span className="text-[8px] font-bold text-slate-400 dark:text-muted-foreground/60 uppercase max-w-[80px] line-clamp-1">{outcome}</span>
                    </div>
                </div>
            </div>

            {/* Identifiability Status Overlay */}
            <div className="absolute bottom-4 inset-x-0 flex justify-center items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Identifiable</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                    <ShieldCheck className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-[8px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">G-Formula Ready</span>
                </div>
            </div>
        </div>
    )
}

export function AnalyticModelConfigurator({ 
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
                    <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-muted-foreground flex items-center gap-3 italic">
                        <Database className="h-3.5 w-3.5 text-primary" />
                        AI Causal Estimator Registry
                    </h3>
                    <Badge variant="outline" className="text-[9px] font-black border-indigo-500/30 text-indigo-600 bg-indigo-500/5 px-3 py-1 uppercase tracking-widest">
                        <LockIcon className="h-3 w-3 mr-1.5" />
                        FDA Submissions Validated
                    </Badge>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {MOCK_REGISTRY_MODELS.map((model) => (
                        <motion.button
                            key={model.method}
                            whileHover={{ y: -4 }}
                            onClick={() => setSelectedMethod(model.method as any)}
                            className={cn(
                                "text-left p-6 rounded-[32px] border transition-all duration-300 relative overflow-hidden group h-full flex flex-col justify-between",
                                selectedMethod === model.method 
                                    ? "border-primary bg-primary/[0.03] shadow-[0_20px_40px_-15px_rgba(var(--primary),0.1)] ring-1 ring-primary/20" 
                                    : "border-slate-200 dark:border-border bg-card hover:border-primary/40"
                            )}
                        >
                            {selectedMethod === model.method && (
                                <div className="absolute top-4 right-4 text-primary">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                            )}
                            <div className="space-y-3">
                                <Badge className="bg-primary/5 text-primary border-none text-[8px] font-black tracking-[0.2em] uppercase py-0.5 px-2">
                                    {model.method}
                                </Badge>
                                <h4 className="text-sm font-black text-slate-900 dark:text-foreground uppercase tracking-tight">{model.name}</h4>
                                <p className="text-[11px] text-slate-500 dark:text-muted-foreground leading-relaxed font-bold uppercase opacity-60 line-clamp-2">
                                    {model.description}
                                </p>
                            </div>
                            <div className="pt-4 flex items-center gap-2">
                                 <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{model.status}</span>
                                 <div className="h-0.5 w-8 bg-emerald-500/30 rounded-full" />
                            </div>
                        </motion.button>
                    ))}
                 </div>
            </section>

            {/* 2. Structural Causal Logic (DAG Mapping) */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-6">
                    <section className="p-10 rounded-[48px] border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-slate-950/20 space-y-10 relative overflow-hidden transition-colors">
                        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                            <GitBranch className="h-32 w-32 rotate-90 text-primary" />
                        </div>
                        
                        <div className="flex items-center justify-between relative z-10">
                            <h3 className="text-xs font-black text-slate-900 dark:text-foreground uppercase tracking-[0.2em] flex items-center gap-3">
                                <Settings2 className="h-4 w-4 text-primary" />
                                Structural Causal Model (DAG)
                            </h3>
                            <div className="flex items-center gap-4">
                                <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-none px-3 py-1 cursor-help transition-all">
                                    <ShieldCheck className="h-3.5 w-3.5 mr-2" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Identifiability Check: Active</span>
                                </Badge>
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-[9px] font-black text-slate-400 dark:text-muted-foreground uppercase opacity-40 tracking-widest">Logic Synced</span>
                                </div>
                            </div>
                        </div>

                    {/* Visual DAG Preview */}
                    <CausalDAG 
                        exposure={exposure} 
                        outcome={outcome} 
                        confounders={confounders} 
                    />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                            {/* Exposure & Outcome */}
                            <div className="space-y-8">
                                <VariableSlot 
                                    label="Exposure (A)" 
                                    value={exposure} 
                                    variant="primary" 
                                    icon={<Activity className="h-3 w-3" />}
                                />
                                <VariableSlot 
                                    label="Outcome (Y)" 
                                    value={outcome} 
                                    variant="emerald" 
                                    icon={<Sparkles className="h-3 w-3" />}
                                />
                                <VariableSlot 
                                    label="Mediator (M)" 
                                    value="Post-Baseline Biomarker Level" 
                                    variant="amber" 
                                    icon={<GitBranch className="h-3 w-3" />}
                                    className="opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all cursor-pointer"
                                />
                            </div>

                            {/* Adjustment Set */}
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 dark:text-muted-foreground uppercase tracking-[0.2em] block mb-4">
                                        Confounding Adjustment Set (Z)
                                    </label>
                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {confounders.map(c => (
                                            <Badge 
                                                key={c} 
                                                variant="secondary" 
                                                className="rounded-2xl px-4 py-2 text-[10px] font-black flex items-center gap-3 group bg-slate-100 dark:bg-muted/50 hover:bg-slate-200 dark:hover:bg-muted transition-all border border-slate-200 dark:border-border/50 uppercase tracking-tight text-slate-900 dark:text-foreground"
                                            >
                                                {c}
                                                <button onClick={() => setConfounders(prev => prev.filter(v => v !== c))} className="text-slate-400 dark:text-muted-foreground/40 hover:text-rose-500 transition-colors">
                                                    <MinusCircle className="h-3.5 w-3.5" />
                                                </button>
                                            </Badge>
                                        ))}
                                        <Button variant="ghost" size="sm" className="rounded-2xl h-10 border-dashed border-slate-300 dark:border-border text-[10px] font-black text-primary hover:bg-primary/5 uppercase tracking-widest px-4">
                                            + Add Covariate
                                        </Button>
                                    </div>
                                </div>

                                {/* Assumptions Registry */}
                                <div className="pt-8 border-t border-slate-200 dark:border-border mt-8">
                                    <label className="text-[10px] font-black text-slate-400 dark:text-muted-foreground uppercase tracking-[0.2em] block mb-4">
                                        Assumptions Registry (Audit Trail)
                                    </label>
                                    <div className="space-y-3">
                                        {[
                                            { label: "Exchangeability", status: "Verified", icon: ShieldCheck, color: "emerald" },
                                            { label: "Positivity", status: "Check Warning", icon: ShieldAlert, color: "amber" },
                                            { label: "SUTVA", status: "Verified", icon: ShieldCheck, color: "emerald" }
                                        ].map((assump, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-muted/40 border border-slate-200 dark:border-border/50 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <assump.icon className={cn("h-3.5 w-3.5", assump.color === 'emerald' ? 'text-emerald-500' : 'text-amber-500')} />
                                                    <span className="text-[10px] font-black uppercase tracking-tight text-slate-900 dark:text-foreground">{assump.label}</span>
                                                </div>
                                                <span className={cn("text-[8px] font-black uppercase tracking-widest", assump.color === 'emerald' ? 'text-emerald-600' : 'text-amber-600')}>{assump.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* 3. Logic Preview (Generative) */}
                <div className="space-y-4">
                     <div className="flex items-center justify-between px-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground flex items-center gap-2">
                            <Code2 className="h-3.5 w-3.5" />
                            Execution Preview
                        </h3>
                     </div>
                     <div className="rounded-[32px] border border-slate-800 dark:border-border bg-slate-950 p-6 font-mono text-[11px] leading-relaxed relative group shadow-2xl overflow-hidden min-h-[300px]">
                        <div className="absolute top-4 right-4 p-2 bg-white/5 rounded-xl border border-white/10 opacity-40 group-hover:opacity-100 transition-opacity">
                            <Binary className="h-4 w-4 text-emerald-400" />
                        </div>
                        <div className="text-emerald-400/80">
                            # Helix OS Structural Causal Model <br/>
                            import causallib from 'helix-inference' <br/><br/>
                            <span className="text-indigo-400">dag</span> = causallib.DAG([<br/>
                            &nbsp;&nbsp;("{exposure}", "{outcome}"), <br/>
                            &nbsp;&nbsp;("{confounders[0]}", "{exposure}"), <br/>
                            &nbsp;&nbsp;("{confounders[0]}", "{outcome}")<br/>
                            ])<br/><br/>
                            <span className="text-blue-400">model</span> = causallib.{selectedMethod}(<br/>
                            &nbsp;&nbsp;learner=causallib.XGBoostLearner(),<br/>
                            &nbsp;&nbsp;effect_type="ATE"<br/>
                            )<br/><br/>
                            <span className="text-purple-400">model.fit</span>(<br/>
                            &nbsp;&nbsp;X=dataset[{confounders.join(', ')}],<br/>
                            &nbsp;&nbsp;a=dataset["{exposure}"],<br/>
                            &nbsp;&nbsp;y=dataset["{outcome}"]<br/>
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
                                data-testid="execute-model-button"
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black h-12 rounded-2xl gap-3 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all text-xs uppercase"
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
}
