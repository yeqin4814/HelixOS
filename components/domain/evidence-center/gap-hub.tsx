import React from 'react';
import { Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { StakeholderType } from "@/lib/evidence-center/types";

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

interface GapHubProps {
    stakeholderMode?: StakeholderType
    config?: any
}

export function GapHub({
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: GapHubProps) {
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
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="space-y-3">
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
                    Evidence <span className="text-muted-foreground/40">Gap Hub</span>
                </h2>
                <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">Autonomous identification of data scarcity and population under-representation across prioritized RWE objectives.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-4">
                    <div className="p-1 rounded-2xl glass border border-white/20 flex gap-1 shadow-sm">
                        <button className="flex-1 py-1.5 px-3 rounded-xl bg-white text-[10px] font-black uppercase tracking-widest text-foreground shadow-sm border border-border">Systemic Gaps</button>
                        <button className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Population Bias</button>
                        <button className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">Missing Biomarkers</button>
                    </div>

                    <div className="space-y-3">
                        {MOCK_GAPS.map((gap, i) => (
                            <div key={i} className="p-4 rounded-xl border border-border bg-card hover:border-amber-300 transition-colors cursor-pointer group shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                                            gap.severity === "High" ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20")}>
                                            {gap.severity} Severity
                                        </div>
                                        <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">{gap.domain}</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-muted-foreground/70">#GAP-{(102 + i).toString()}</span>
                                </div>
                                <h3 className="font-black text-foreground mb-1 group-hover:text-amber-600 transition-colors uppercase tracking-tight">{gap.title}</h3>
                                <p className="text-xs text-muted-foreground italic leading-relaxed">
                                    {remediated && gap.title.includes("Taiwan") ? "REMEDIATION ACTIVE: Standardizing covariates..." : gap.impact}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="p-4 rounded-xl glass border border-amber-500/20 space-y-3 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <Layers className="h-12 w-12 text-amber-500" />
                        </div>
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-500/80">Gap Intensity Map</h3>
                        <div className="h-40 bg-white/40 rounded-xl border border-border/50 flex flex-col items-center justify-center gap-3 p-4 backdrop-blur-sm">
                            <div className="w-full flex justify-between items-center text-[10px] font-black text-amber-600 uppercase tracking-tighter">
                                <span>Data Reliability</span>
                                <span>{remediated ? 95 : 82}%</span>
                            </div>
                            <div className="w-full h-2 bg-muted/50 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: "82%" }}
                                    animate={{ width: remediated ? "95%" : "82%" }}
                                    className="h-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                                />
                            </div>
                            <div className="w-full h-px bg-amber-500/10" />
                            <div className="w-full flex justify-between items-center text-[10px] font-black text-amber-600 uppercase tracking-tighter">
                                <span>Pop representation</span>
                                <span>{remediated ? 88 : 68}%</span>
                            </div>
                            <div className="w-full h-2 bg-muted/50 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: "68%" }}
                                    animate={{ width: remediated ? "88%" : "68%" }}
                                    className="h-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                                />
                            </div>
                        </div>
                        <p className="text-[10px] text-muted-foreground italic leading-relaxed">
                            {remediated ? "Remediation loop active. Standardizing regional covariates into the CKG." : "EASL identifies a 15% increase in population representation gap for the Taiwan cohort since last refresh."}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl glass border border-primary/20 text-foreground space-y-3 shadow-2xl relative overflow-hidden group/remed">
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/20" />
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Policy-Anchored remediation</span>
                        </div>
                        <h4 className="text-sm font-black tracking-tight leading-tight">
                            {remediated ? "Taiwan remediation cycle initiated." : "Apply Part 11 remediation to missing Taiwan demographics?"}
                        </h4>
                        <Button
                            onClick={handleRemediate}
                            disabled={isRemediating || remediated}
                            className={cn(
                                "w-full font-black text-[10px] uppercase tracking-widest py-6 h-auto transition-all shadow-lg",
                                remediated ? "bg-emerald-600 text-white" : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/10"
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
