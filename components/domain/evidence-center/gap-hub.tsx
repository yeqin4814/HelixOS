import React from 'react';
import { Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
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
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <PageHeader
                title="Evidence"
                secondaryTitle="Desk"
                description={stakeholderMode === 'regulator'
                    ? "Identify and monitor data scarcity and population under-representation across prioritized RWE objectives."
                    : stakeholderMode === 'payer'
                        ? "Scan for evidence gaps affecting reimbursement thresholds and value-based clinical assessments."
                        : "Detect evidence scarcity across patient cohorts to prioritize investigator-initiated research and gap remediation."
                }
                badge={config.objectiveTitle}
                badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
                icon={Layers}
                size="compact"
                className="pb-0"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-4">
                    <div className="p-1 rounded-xl bg-muted/30 border border-border flex gap-1 shadow-sm">
                        <button className="flex-1 py-1.5 px-3 rounded-lg bg-white text-[10px] font-semibold uppercase tracking-wider text-foreground shadow-sm border border-border">Systemic Gaps</button>
                        <button className="flex-1 py-1.5 px-3 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors uppercase">Population Bias</button>
                        <button className="flex-1 py-1.5 px-3 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors uppercase">Missing Biomarkers</button>
                    </div>

                    <div className="space-y-3">
                        {MOCK_GAPS.map((gap, i) => (
                            <div key={i} className="p-5 rounded-xl border border-border bg-card hover:border-amber-400 transition-all cursor-pointer group shadow-sm">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border",
                                            gap.severity === "High" ? "bg-red-50 text-red-600 border-red-100" : "bg-amber-50 text-amber-600 border-amber-100")}>
                                            {gap.severity} Severity
                                        </div>
                                        <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider">{gap.domain}</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-muted-foreground/20">#GAP-{(102 + i).toString()}</span>
                                </div>
                                <h3 className="font-bold text-foreground mb-1 group-hover:text-amber-600 transition-colors tracking-tight">{gap.title}</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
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
                        <h3 className="text-[10px] font-bold uppercase tracking-wider text-amber-500/80">Gap Intensity Map</h3>
                        <div className="h-40 bg-white/40 rounded-xl border border-border/50 flex flex-col items-center justify-center gap-3 p-4 backdrop-blur-sm">
                            <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-600 uppercase tracking-wider">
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
                            <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-600 uppercase tracking-wider">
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
                        <p className="text-[10px] text-muted-foreground leading-relaxed">
                            {remediated ? "Remediation loop active. Standardizing regional covariates into the CKG." : "EASL identifies a 15% increase in population representation gap for the Taiwan cohort since last refresh."}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl glass border border-primary/20 text-foreground space-y-3 shadow-sm relative overflow-hidden group/remed">
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/20" />
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">Policy-Anchored remediation</span>
                        </div>
                        <h4 className="text-sm font-bold tracking-tight leading-tight">
                            {remediated ? "Taiwan remediation cycle initiated." : "Apply Part 11 remediation to missing Taiwan demographics?"}
                        </h4>
                        <Button
                            onClick={handleRemediate}
                            disabled={isRemediating || remediated}
                            className={cn(
                                "w-full font-bold text-[10px] uppercase tracking-wider py-5 h-auto transition-all shadow-sm",
                                remediated ? "bg-emerald-600 text-white" : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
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
