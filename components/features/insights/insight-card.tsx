
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";
import { Badge } from "@/components/atomic/badge";
import { TrendingUp, TrendingDown, Minus, ArrowRight, Clock } from "lucide-react";
import { InsightResult } from "@/lib/data/insights-results";
import { cn } from "@/lib/utils";

interface InsightCardProps {
    insight: InsightResult;
    onClick?: () => void;
}

export function InsightCard({ insight, onClick }: InsightCardProps) {
    return (
        <Card
            className="group hover:shadow-sm transition-all duration-300 cursor-pointer border-border bg-card rounded-xl overflow-hidden relative"
            onClick={onClick}
        >
            <CardHeader className="p-5 pb-2">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className={cn(
                                "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border-none shadow-sm",
                                insight.status === 'active' ? "bg-emerald-100 text-emerald-700" :
                                    insight.status === 'review' ? "bg-amber-100 text-amber-700" :
                                        "bg-muted text-muted-foreground"
                            )}>
                                {insight.status}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {insight.updatedAt}
                            </span>
                        </div>
                        <CardTitle className="text-sm font-bold text-foreground group-hover:text-primary transition-colors tracking-tight leading-snug mt-2">
                            {insight.title}
                        </CardTitle>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-5 pt-0 space-y-4">
                <div className="text-xs font-semibold text-primary/80 px-3 py-2 bg-primary/5 rounded-lg border-l-2 border-primary/30 leading-relaxed">
                    {insight.headline}
                </div>

                <div className="grid grid-cols-2 gap-2">
                    {insight.metrics.slice(0, 2).map((m, i) => (
                        <div key={i} className="bg-muted/30 p-3 rounded-lg border border-border transition-colors">
                            <div className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mb-1">{m.label}</div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-foreground tracking-tight">{m.value}</span>
                                {m.trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-600" />}
                                {m.trend === 'down' && <TrendingDown className="h-3 w-3 text-destructive" />}
                                {m.trend === 'stable' && <Minus className="h-3 w-3 text-muted-foreground" />}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-all">
                    <span>View Detail</span>
                    <ArrowRight className="h-3 w-3" />
                </div>
            </CardContent>
            
            {/* Reflective shine effect on hover */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        </Card>
    );
}
