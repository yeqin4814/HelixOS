import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
      case 'exempt': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'expedited': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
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
    <Card className={cn("overflow-hidden border-slate-800 bg-slate-900/50 backdrop-blur-sm", className)}>
      <CardHeader className="py-3 bg-slate-800/30 border-b border-slate-800">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            Study Type & Methodology
          </CardTitle>
          <Badge variant="outline" className={cn("text-[10px] uppercase font-bold", getReviewColor(irbReviewLevel))}>
            IRB: {irbReviewLevel.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="py-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Study Type</p>
            <div className="flex items-center gap-2 text-slate-200">
              <div className="p-1 rounded bg-indigo-500/20 text-indigo-400">
                {getIcon(studyType)}
              </div>
              <span className="text-sm capitalize font-medium">{studyType}</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Methodology</p>
            <div className="flex items-center gap-2 text-slate-200">
              <div className="p-1 rounded bg-emerald-500/20 text-emerald-400">
                <Info className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium">{methodology}</span>
            </div>
          </div>
        </div>
        
        <div className="pt-2 border-t border-slate-800/50">
          <p className="text-[10px] text-slate-400 italic">
            * Suggested dimensions and risk levels are autonomously estimated based on Spirit/Strobe AI classification.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
