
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
                                "text-[10px] uppercase font-bold px-1.5 py-0 border-none",
                                insight.status === 'active' ? "bg-emerald-100 text-emerald-700" :
                                    insight.status === 'review' ? "bg-amber-100 text-amber-700" :
                                        "bg-muted text-muted-foreground"
                            )}>
                                {insight.status}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" />
                                {insight.updatedAt}
                            </span>
                        </div>
                        <CardTitle className="text-sm font-bold text-foreground group-hover:text-emerald-500 transition-colors">
                            {insight.title}
                        </CardTitle>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
                <p className="text-xs font-semibold text-emerald-700 line-clamp-1">
                    {insight.headline}
                </p>

                <div className="grid grid-cols-2 gap-2">
                    {insight.metrics.slice(0, 2).map((m, i) => (
                        <div key={i} className="bg-muted/50 p-2 rounded border border-border">
                            <div className="text-[10px] text-muted-foreground font-medium truncate uppercase tracking-tighter">{m.label}</div>
                            <div className="flex items-center justify-between mt-0.5">
                                <span className="text-xs font-bold text-foreground">{m.value}</span>
                                {m.trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-500" />}
                                {m.trend === 'down' && <TrendingDown className="h-3 w-3 text-rose-500" />}
                                {m.trend === 'stable' && <Minus className="h-3 w-3 text-muted-foreground/50" />}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-[10px]">
                    <span className="text-muted-foreground font-medium">Click to view decision log</span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground/50 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                </div>
            </CardContent>
        </Card>
    );
}
