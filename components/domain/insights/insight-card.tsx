
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, ArrowRight, Clock } from "lucide-react";
import { InsightResult } from "@/lib/insights-results";
import { cn } from "@/lib/utils";

interface InsightCardProps {
    insight: InsightResult;
    onClick?: () => void;
}

export function InsightCard({ insight, onClick }: InsightCardProps) {
    return (
        <Card
            className="group hover:shadow-md transition-all cursor-pointer border-border overflow-hidden"
            onClick={onClick}
        >
            <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className={cn(
                                "text-[9px] font-black uppercase tracking-widest px-2 py-0 border-none",
                                insight.status === 'active' ? "bg-primary/20 text-primary border border-primary/20 shadow-sm" :
                                    insight.status === 'review' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-sm" :
                                        "bg-muted text-muted-foreground"
                            )}>
                                {insight.status}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" />
                                {insight.updatedAt}
                            </span>
                        </div>
                        <CardTitle className="text-sm font-black text-foreground group-hover:text-primary transition-colors uppercase tracking-tight">
                            {insight.title}
                        </CardTitle>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
                <p className="text-[11px] font-bold text-primary/80 line-clamp-1 italic px-2 py-0.5 bg-primary/5 rounded border-l-2 border-primary/30">
                    {insight.headline}
                </p>

                <div className="grid grid-cols-2 gap-2">
                    {insight.metrics.slice(0, 2).map((m, i) => (
                        <div key={i} className="bg-muted/30 p-2.5 rounded-lg border border-border shadow-inner group-hover/card:bg-muted/50 transition-colors">
                            <div className="text-[9px] text-muted-foreground font-black truncate uppercase tracking-[0.15em] mb-1">{m.label}</div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-black text-foreground">{m.value}</span>
                                {m.trend === 'up' && <TrendingUp className="h-4 w-4 text-primary" />}
                                {m.trend === 'down' && <TrendingDown className="h-4 w-4 text-destructive" />}
                                {m.trend === 'stable' && <Minus className="h-4 w-4 text-muted-foreground/30" />}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 group-hover:text-primary transition-colors">
                    <span>Access Decision Vault</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
            </CardContent>
        </Card>
    );
}
