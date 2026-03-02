import React from 'react';
import { Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface Gap {
    title: string;
    severity: "High" | "Med" | "Low";
    domain: string;
    impact: string;
}

const MOCK_GAPS: Gap[] = [
    { title: "Missing PD-L1 Status", severity: "High", domain: "Oncology", impact: "Causal confounding in NSCLC population." },
    { title: "Sample Attrition: Taiwan Regional", severity: "Med", domain: "Demographics", impact: "Reduced power for sub-national analysis." },
    { title: "Missing Comorbidity Baseline", severity: "High", domain: "Clinical", impact: "Prevents PSM balance on cardiovascular risk." }
];

export function GapHub() {
    const [isRemediating, setIsRemediating] = React.useState(false);
    const [remediated, setRemediated] = React.useState(false);

    const handleRemediate = () => {
        setIsRemediating(true);
        setTimeout(() => {
            setIsRemediating(false);
            setRemediated(true);
        }, 2000);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="space-y-2">
                <h1 className="text-3xl font-black tracking-tight text-slate-900">Evidence <span className="text-amber-500">Gap Hub</span></h1>
                <p className="text-slate-500 text-sm italic">Autonomous identification of data scarcity and population under-representation across prioritized RWE objectives.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="p-1 rounded-2xl bg-slate-100/50 flex gap-1">
                        <button className="flex-1 py-1.5 px-3 rounded-xl bg-white text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm border border-slate-200">Systemic Gaps</button>
                        <button className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-700">Population Bias</button>
                        <button className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-700">Missing Biomarkers</button>
                    </div>

                    <div className="space-y-3">
                        {MOCK_GAPS.map((gap, i) => (
                            <div key={i} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-amber-300 transition-colors cursor-pointer group shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                            gap.severity === "High" ? "bg-red-50 text-red-600 border border-red-100" : "bg-amber-50 text-amber-600 border border-amber-100")}>
                                            {gap.severity} Severity
                                        </div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{gap.domain}</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-300">#GAP-{(102 + i).toString()}</span>
                                </div>
                                <h3 className="font-black text-slate-900 mb-1 group-hover:text-amber-600 transition-colors uppercase tracking-tight">{gap.title}</h3>
                                <p className="text-xs text-slate-500 italic leading-relaxed">
                                    {remediated && gap.title.includes("Taiwan") ? "REMEDIATION ACTIVE: Standardizing covariates..." : gap.impact}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-4">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-600">Gap Intensity Map</h3>
                        <div className="h-40 bg-white/50 rounded-xl border border-amber-100 flex flex-col items-center justify-center gap-2 p-4">
                            <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-800 uppercase">
                                <span>Data Reliability</span>
                                <span>{remediated ? 95 : 82}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: "82%" }}
                                    animate={{ width: remediated ? "95%" : "82%" }}
                                    className="h-full bg-amber-500"
                                />
                            </div>
                            <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-800 uppercase mt-2">
                                <span>Pop representation</span>
                                <span>{remediated ? 88 : 68}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: "68%" }}
                                    animate={{ width: remediated ? "88%" : "68%" }}
                                    className="h-full bg-amber-500"
                                />
                            </div>
                        </div>
                        <p className="text-[10px] text-amber-700/70 italic leading-relaxed">
                            {remediated ? "Remediation loop active. Standardizing regional covariates into the CKG." : "EASL identifies a 15% increase in population representation gap for the Taiwan cohort since last refresh."}
                        </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-xl">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Policy-Anchored remediation</span>
                        </div>
                        <h4 className="text-sm font-black tracking-tight leading-tight">
                            {remediated ? "Taiwan remediation cycle initiated." : "Apply Part 11 remediation to missing Taiwan demographics?"}
                        </h4>
                        <Button
                            onClick={handleRemediate}
                            disabled={isRemediating || remediated}
                            className={cn(
                                "w-full font-black text-[10px] uppercase tracking-widest py-6 h-auto transition-all",
                                remediated ? "bg-emerald-600" : "bg-indigo-600 hover:bg-indigo-700"
                            )}
                        >
                            {isRemediating ? "Initializing Loop..." : remediated ? "Loop Active" : "Invoke Remediation Loop"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
