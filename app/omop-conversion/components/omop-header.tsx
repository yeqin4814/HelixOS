"use client";

import { Sparkles, Activity } from "lucide-react";
import { PageHeader } from "@/components/atomic/page-header";
import { ConversionSparkline } from "./conversion-sparkline";
import { InlineStatus } from "@/components/atomic/inline-status";

interface OmopHeaderProps {
  mappingDensity: number;
  feedback: any;
}

export function OmopHeader({ mappingDensity, feedback }: OmopHeaderProps) {
  return (
    <>
      <InlineStatus feedback={feedback} />
      <PageHeader
        title="Agentic"
        secondaryTitle="OMOP Converter"
        description="Helix Fabric 2.4 / Automated terminology alignment and structural transformation engine for clinical data standardization."
        badge="Semantic Engine"
        badgeVariant="indigo"
        icon={Sparkles}
      >
        <div className="flex items-center gap-8">
          <ConversionSparkline density={mappingDensity} />
          
          <div className="flex flex-col items-end">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5 opacity-70">Compliance Status</div>
            <div className="flex items-center gap-1.5 bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/10 shadow-sm">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider">HIPAA Protected</span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center relative shadow-sm group hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
            <Activity className="h-5 w-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
            <div className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-indigo-500 rounded-full border-2 border-white dark:border-slate-950 shadow-sm" />
          </div>
        </div>
      </PageHeader>
    </>
  );
}
