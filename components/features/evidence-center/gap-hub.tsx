import React from 'react';
import { Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { PageHeader } from "@/components/atomic/page-header";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { StakeholderType } from "@/lib/evidence-center/types";
import { useEvidenceGaps } from '@/lib/evidence-center/use-evidence-gaps';
import { GapCard } from './gap-card';

interface GapHubProps {
    stakeholderMode?: StakeholderType
    config?: any
}

export function GapHub({
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: GapHubProps) {
    const { gaps, isRemediating, remediated, remediate } = useEvidenceGaps();

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <PageHeader
                title="Evidence"
                secondaryTitle="Desk"
                description={stakeholderMode === 'regulator'
                    ? "Identify and monitor data scarcity and population under-representation across prioritized RWE objectives."
                    : stakeholderMode === 'payer'
                        ? "Scan for evidence gaps affecting reimbursement thresholds and value-based clinical assessments."
                        : "Understand current prioritized evidence gaps at therapeutic area or indication level to shape your RWE strategy."
                }
                badge={config.objectiveTitle}
                badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
                icon={Layers}
                size="compact"
                className="pb-0"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-4">
                    <div className="p-1 rounded-xl bg-muted/20 border border-border/50 flex gap-1 shadow-sm">
                        <button className="flex-1 py-1.5 px-3 rounded-lg bg-primary text-[10px] font-black uppercase tracking-wider text-primary-foreground shadow-premium-subtle border border-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]">Evidence Gap</button>
                        <button className="flex-1 py-1.5 px-3 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors uppercase">Population Bias</button>
                        <button className="flex-1 py-1.5 px-3 rounded-lg text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors uppercase">Missing Biomarkers</button>
                    </div>

                    <div className="space-y-3">
                        {gaps.map((gap, index) => (
                            <GapCard key={gap.title} gap={gap} gapNumber={102 + index} remediated={remediated} index={index} />
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="p-4 rounded-xl glass border border-warning/20 space-y-3 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <Layers className="h-12 w-12 text-warning" />
                        </div>
                        <h3 className="text-[10px] font-black uppercase tracking-wider text-warning/80">Gap Intensity Map</h3>
                        <div className="h-40 bg-white/20 dark:bg-warning/5 rounded-xl border border-warning/10 flex flex-col items-center justify-center gap-3 p-4 backdrop-blur-sm">
                            <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                                <span>Data Reliability</span>
                                <span>{remediated ? 95 : 82}%</span>
                            </div>
                            <div className="w-full h-2 bg-muted/50 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: "82%" }}
                                    animate={{ width: remediated ? "95%" : "82%" }}
                                    className="h-full bg-warning shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                                />
                            </div>
                            <div className="w-full h-px bg-warning/10" />
                            <div className="w-full flex justify-between items-center text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                                <span>Pop representation</span>
                                <span>{remediated ? 88 : 68}%</span>
                            </div>
                            <div className="w-full h-2 bg-muted/50 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: "68%" }}
                                    animate={{ width: remediated ? "88%" : "68%" }}
                                    className="h-full bg-warning shadow-[0_0_8px_rgba(245,158,11,0.4)]"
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
                            onClick={remediate}
                            disabled={isRemediating || remediated}
                            className={cn(
                                "w-full font-bold text-[10px] uppercase tracking-wider py-5 h-auto transition-all shadow-sm",
                                remediated ? "bg-emerald-600 text-white" : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                            )}
                            data-testid="remediate-button"
                        >
                            {isRemediating ? "Initializing Loop..." : remediated ? "Loop Active" : "Invoke Remediation Loop"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
