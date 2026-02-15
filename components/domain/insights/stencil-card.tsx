
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Layout, Users, Map, FileText, ArrowLeftRight, ChevronRight } from "lucide-react";
import { Stencil } from "@/lib/insights-data";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, any> = {
    Users,
    Map,
    FileText,
    ArrowLeftRight,
    Layout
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
                "group relative overflow-hidden transition-all hover:shadow-md cursor-pointer border-slate-200/60",
                isSelected && "border-emerald-500 ring-1 ring-emerald-500/20 bg-emerald-50/10"
            )}
            onClick={onClick}
        >
            <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start mb-2">
                    <div className={cn(
                        "p-2 rounded-lg bg-slate-100 text-slate-600 transition-colors",
                        isSelected ? "bg-emerald-100 text-emerald-600" : "group-hover:bg-slate-200"
                    )}>
                        <Icon className="h-5 w-5" />
                    </div>
                    {stencil.isCertified && (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 flex gap-1 px-1.5 py-0">
                            <CheckCircle2 className="h-3 w-3" />
                            Certified
                        </Badge>
                    )}
                </div>
                <CardTitle className="text-base font-semibold tracking-tight">{stencil.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <CardDescription className="text-sm line-clamp-2 leading-relaxed">
                    {stencil.description}
                </CardDescription>

                <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                        {stencil.parameters.length} Parameters
                    </span>
                    <div className={cn(
                        "flex items-center text-xs font-semibold transition-all",
                        isSelected ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                    )}>
                        Configure
                        <ChevronRight className="h-3 w-3 ml-0.5" />
                    </div>
                </div>
            </CardContent>

            {/* Hover overlay/effect */}
            <div className={cn(
                "absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 transition-opacity",
                isSelected ? "opacity-100" : "group-hover:opacity-100"
            )} />
        </Card>
    );
}
