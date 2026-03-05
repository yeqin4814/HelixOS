import React from 'react';
import { Activity, Binary } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export function CausalInferenceEngine({ onGenerateReport }: { onGenerateReport?: () => void }) {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 text-foreground">
            <div className="space-y-2">
                <h1 className="text-3xl font-black tracking-tight text-foreground uppercase">Causal Inference <span className="text-emerald-500 italic">Engine</span></h1>
                <p className="text-muted-foreground text-sm italic border-l-2 border-emerald-500 pl-4 py-1 bg-emerald-50/30">Target Trial Emulation (TTE) results utilizing Doubly Robust Estimators for Real-World Evidence (RWE).</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Hazard Ratio Plot UI */}
                    <div className="p-8 rounded-[2rem] border border-border bg-card shadow-xl shadow-primary/5 relative overflow-hidden group">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h3 className="text-[14px] font-black uppercase tracking-widest text-foreground group-hover:text-emerald-600 transition-colors">Hazard Ratio (OS)</h3>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Primary Endpoint: Overall Survival</p>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-100/50 rounded-full border border-emerald-200 shadow-sm animate-pulse-slow">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" />
                                <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Doubly Robust</span>
                            </div>
                        </div>

                        <div className="relative h-56 flex items-center justify-center bg-muted/30/50 rounded-2xl border border-border p-8">
                            <div className="absolute inset-0 flex items-center px-8">
                                <div className="w-full h-px border-t border-dashed border-border" />
                            </div>
                            <div className="absolute left-[33.33%] h-full w-px border-l border-border" />
                            <div className="absolute left-[50%] h-full w-[1.5px] bg-muted-foreground/30 font-mono" /> {/* Line of Null Effect: 1.0 */}

                            {/* The Forest Plot Representation */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.8 }}
                                className="relative flex items-center"
                            >
                                <div className="w-48 h-[3px] bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
                                <div className="absolute left-0 w-1.5 h-4 bg-emerald-500 -ml-0.5 rounded-full" />
                                <div className="absolute right-0 w-1.5 h-4 bg-emerald-500 -mr-0.5 rounded-full" />
                                <motion.div
                                    whileHover={{ scale: 1.4, rotate: 45 }}
                                    className="absolute left-1/2 -ml-3.5 w-7 h-7 rounded-xl bg-emerald-600 shadow-2xl border-4 border-white transform cursor-crosshair group-hover:bg-emerald-500 transition-colors"
                                />
                            </motion.div>

                            <div className="absolute bottom-4 w-full px-8 flex justify-between text-[11px] font-black font-mono text-muted-foreground pt-4 uppercase tracking-tighter">
                                <span>0.25</span>
                                <span>0.50</span>
                                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-black scale-110">0.72 (HR)</span>
                                <span>1.0 <span className="text-[8px] font-bold text-muted-foreground/70 ml-1">(Null)</span></span>
                                <span>1.50</span>
                            </div>
                        </div>

                        <div className="mt-10 flex justify-around border-t border-border pt-8 gap-4">
                            {[
                                { val: "0.72", label: "Hazard Ratio", desc: "Treatment Benefit" },
                                { val: "[0.65, 0.81]", label: "95% Conf. Int.", desc: "Interval Stability" },
                                { val: "< 0.001", label: "P-Value", desc: "Significance Score" }
                            ].map((stat, i) => (
                                <div key={i} className="text-center group-hover:translate-y-[-2px] transition-transform">
                                    <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</div>
                                    <div className="text-2xl font-black text-foreground tracking-tighter">{stat.val}</div>
                                    <div className="text-[8px] font-black text-emerald-600/70 uppercase tracking-tighter mt-1">{stat.desc}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="p-8 rounded-[2rem] bg-gradient-to-br from-indigo-900 to-indigo-950 text-white shadow-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                                <Binary className="h-24 w-24" />
                            </div>
                            <div className="relative z-10">
                                <div className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3">Cohort Balance Score</div>
                                <div className="text-5xl font-black tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-indigo-300">0.984</div>
                                <p className="text-[11px] text-indigo-200/80 leading-relaxed font-bold border-l border-indigo-500 pl-3">
                                    Post-PSM/IPTW weights indicate excellent covariate overlap across treatment and control groups.
                                </p>
                            </div>
                        </motion.div>
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="p-8 rounded-[2rem] bg-card border border-border shadow-xl shadow-primary/5"
                        >
                            <div className="text-[12px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3">Attrition Summary</div>
                            <div className="flex items-baseline gap-2 mb-4">
                                <span className="text-5xl font-black text-foreground tracking-tighter">2,402</span>
                                <span className="text-lg font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded-lg">-12%</span>
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
                                Excluded due to lack of overlap or missing baseline covariates in target population.
                            </p>
                        </motion.div>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="p-8 rounded-3xl border border-border bg-card shadow-lg space-y-6 group">
                        <div className="flex items-center gap-3 border-b border-border pb-4">
                            <div className="p-2 rounded-xl bg-amber-100/50">
                                <Activity className="h-5 w-5 text-amber-600" />
                            </div>
                            <h3 className="text-[12px] font-black uppercase tracking-widest text-foreground">Balance Matrix (SMD)</h3>
                        </div>
                        <div className="space-y-5">
                            {['Age', 'Packs/Year', 'Baseline BMI', 'Comorbidity Score'].map((feature, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tight">
                                        <span className="text-muted-foreground">{feature}</span>
                                        <span className="text-emerald-700 font-mono tracking-tighter">SMD &lt; 0.1</span>
                                    </div>
                                    <div className="w-full h-2 bg-muted/50 rounded-full overflow-hidden shadow-inner">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${90 + (i * 2)}%` }}
                                            transition={{ duration: 1.2, delay: 0.1 * i }}
                                            className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="pt-4 text-center">
                            <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">Logic Certified Logic Verified via EASL</span>
                        </div>
                    </div>

                    <div className="p-8 rounded-3xl bg-indigo-50/50 border border-indigo-100 space-y-6 relative overflow-hidden">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-indigo-400 italic">EASL Interpretation</h3>
                        </div>
                        <p className="text-sm text-indigo-900/90 leading-relaxed font-bold tracking-tight">
                            "Clinical effect remains robust after adjusting for socio-economic variables. PSM weighting confirms high-integrity evidence generated."
                        </p>
                        <Button
                            onClick={onGenerateReport}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[12px] uppercase tracking-[0.2em] py-8 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            Draft Submission Report
                        </Button>
                        <p className="text-[10px] text-indigo-400 font-bold text-center italic">Ready for regulatory narrative generation</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
