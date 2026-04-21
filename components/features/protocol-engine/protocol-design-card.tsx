import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";
import { Badge } from "@/components/atomic/badge";
import { Beaker, Scan, ShieldCheck, Info } from 'lucide-react';
import { cn } from "@/lib/utils";

interface ProtocolDesignCardProps {
  studyType?: string;
  methodology?: string;
  irbReviewLevel?: string;
  className?: string;
}

export const ProtocolDesignCard: React.FC<ProtocolDesignCardProps> = ({
  studyType = 'interventional',
  methodology = 'RCT',
  irbReviewLevel = 'expedited',
  className
}) => {
  const getReviewColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'exempt': return 'bg-success/10 text-success border-success/20';
      case 'expedited': return 'bg-warning/10 text-warning border-warning/20';
      case 'full_board': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'interventional': return <Beaker className="w-4 h-4" />;
      case 'observational': return <Scan className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <div className={cn("group relative overflow-hidden bg-[#0D0E15] border border-white/5 rounded-3xl p-8 transition-all duration-500 hover:border-primary/30 hover:shadow-premium shadow-lg", className)}>
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-primary" />
          <h4 className="text-sm font-black text-white uppercase tracking-[0.1em]">Study Design Classification</h4>
        </div>
        <Badge variant="outline" className={cn("text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-lg border-2", getReviewColor(irbReviewLevel))}>
          IRB: {irbReviewLevel.replace('_', ' ')}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-3">
          <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] group-hover:text-primary transition-colors">Study Taxonomy</p>
          <div className="flex items-center gap-4 text-slate-200 bg-white/[0.03] p-4 rounded-2xl border border-white/5">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-inner">
              {getIcon(studyType)}
            </div>
            <span className="text-base capitalize font-black tracking-tight">{studyType}</span>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] group-hover:text-success transition-colors">Methodological Mesh</p>
          <div className="flex items-center gap-4 text-slate-200 bg-white/[0.03] p-4 rounded-2xl border border-white/5 text-success">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-success/10 text-success border border-success/20 shadow-inner">
              <Info className="w-5 h-5" />
            </div>
            <span className="text-base font-black tracking-tight text-slate-200">{methodology}</span>
          </div>
        </div>
      </div>
      
      <div className="mt-8 pt-4 border-t border-white/5">
        <p className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-widest leading-relaxed">
          * DIMENSIONS AND RISK CLASSIFICATIONS ARE AUTONOMOUSLY ESTIMATED VIA SPIRIT/STROBE REGULATORY ENGINE V4.1.
        </p>
      </div>
    </div>
  );
};
