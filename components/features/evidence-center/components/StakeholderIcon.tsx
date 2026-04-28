import React from 'react';
import { 
    Users, 
    Stethoscope, 
    Scale, 
    Library 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function StakeholderIcon({ type }: { type: string }) {
    const icons = {
        hcp: { icon: Stethoscope, color: "text-emerald-500", bg: "bg-emerald-50" },
        regulator: { icon: Scale, color: "text-indigo-500", bg: "bg-indigo-50" },
        payer: { icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
        guideline: { icon: Library, color: "text-amber-500", bg: "bg-amber-50" }
    };
    const config = icons[type as keyof typeof icons] || icons.hcp;
    const Icon = config.icon;

    return (
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center border border-slate-100", config.bg)} title={type}>
            <Icon className={cn("w-4 h-4", config.color)} />
        </div>
    );
}
