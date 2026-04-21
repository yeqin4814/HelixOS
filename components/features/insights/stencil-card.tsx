
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atomic/card";
import { Badge } from "@/components/atomic/badge";
import {
    CheckCircle2, Layout, Users, Map, FileText, ArrowLeftRight, ChevronRight,
    TrendingUp, Activity, ShieldAlert, Network, Scale, Calculator, Filter, Target, PieChart
} from "lucide-react";
import { Stencil } from "@/lib/data/insights-data";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, any> = {
    Users,
    Map,
    FileText,
    ArrowLeftRight,
    Layout,
    TrendingUp,
    Activity,
    ShieldAlert,
    Network,
    Scale,
    Calculator,
    Filter,
    Target,
    PieChart
};

interface StencilCardProps {
    stencil: Stencil;
    onClick?: () => void;
    isSelected?: boolean;
}

export function StencilCard({ stencil, onClick, isSelected }: StencilCardProps) {
    const Icon = ICON_MAP[stencil.icon] || Layout;

    return (
        <Card
            className={cn(
                "group relative overflow-hidden transition-all duration-300 hover:shadow-sm cursor-pointer border-border bg-card rounded-xl",
                isSelected && "border-primary ring-1 ring-primary/20 bg-primary/5 shadow-md scale-[1.01]"
            )}
            onClick={onClick}
        >
            <CardHeader className="p-5 pb-3">
                <div className="flex justify-between items-start mb-4">
                    <div className={cn(
                        "h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground transition-all duration-300",
                        isSelected ? "bg-primary text-primary-foreground shadow-sm" : "group-hover:bg-primary/10 group-hover:text-primary"
                    )}>
                        <Icon className="h-5 w-5" />
                    </div>
                    {stencil.isCertified && (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 flex gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                            <CheckCircle2 className="h-3 w-3" />
                            Certified
                        </Badge>
                    )}
                </div>
                <CardTitle className="text-sm font-bold tracking-tight text-foreground group-hover:text-primary transition-colors leading-tight">{stencil.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0">
                <CardDescription className="text-xs line-clamp-2 leading-relaxed font-medium text-muted-foreground">
                    {stencil.description}
                </CardDescription>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                        {stencil.parameters.length} Parameters
                    </span>
                    <div className={cn(
                        "flex items-center text-[10px] font-bold uppercase tracking-wider transition-all",
                        isSelected ? "text-primary" : "text-muted-foreground/60 group-hover:text-primary"
                    )}>
                        Configure
                        <ChevronRight className="h-3 w-3 ml-1" />
                    </div>
                </div>
            </CardContent>

            {/* Premium highlight beam */}
            <div className={cn(
                "absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 transition-opacity duration-700 pointer-events-none",
                isSelected ? "opacity-100" : "group-hover:opacity-100"
            )} />
        </Card>
    );
}
