
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    CheckCircle2, Layout, Users, Map, FileText, ArrowLeftRight, ChevronRight,
    TrendingUp, Activity, ShieldAlert, Network, Scale, Calculator, Filter, Target, PieChart
} from "lucide-react";
import { Stencil } from "@/lib/insights-data";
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
                "group relative overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer border-border bg-card/40 backdrop-blur-sm",
                isSelected && "border-primary ring-1 ring-primary/30 bg-primary/10 shadow-lg shadow-primary/5"
            )}
            onClick={onClick}
        >
            <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start mb-2">
                    <div className={cn(
                        "p-2.5 rounded-xl bg-muted text-muted-foreground transition-all duration-500",
                        isSelected ? "bg-primary text-primary-foreground shadow-md rotate-3" : "group-hover:bg-primary/10 group-hover:text-primary group-hover:-rotate-3"
                    )}>
                        <Icon className="h-5 w-5" />
                    </div>
                    {stencil.isCertified && (
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 flex gap-1 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest">
                            <CheckCircle2 className="h-3 w-3" />
                            Certified
                        </Badge>
                    )}
                </div>
                <CardTitle className="text-base font-black tracking-tight text-foreground group-hover:text-primary transition-colors">{stencil.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <CardDescription className="text-sm line-clamp-2 leading-relaxed">
                    {stencil.description}
                </CardDescription>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        {stencil.parameters.length} Variables
                    </span>
                    <div className={cn(
                        "flex items-center text-[10px] font-black uppercase tracking-widest transition-all",
                        isSelected ? "text-primary" : "text-muted-foreground/80 group-hover:text-primary"
                    )}>
                        Configure Stencil
                        <ChevronRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </CardContent>

            {/* Hover overlay/effect */}
            <div className={cn(
                "absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 transition-opacity duration-500",
                isSelected ? "opacity-100" : "group-hover:opacity-100"
            )} />
        </Card>
    );
}
