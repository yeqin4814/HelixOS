"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, ShieldAlert, AlertTriangle, CheckCircle, Info } from "lucide-react";

interface InsightsPanelProps {
    reasoning: string[];
    risks: string[];
}

/**
 * SRP: Component for rendering qualitative insights (Reasoning & Risks).
 */
export function InsightsPanel({ reasoning, risks }: InsightsPanelProps) {
    const getReasoningIcon = (text: string) => {
        const lower = text.toLowerCase();
        if (lower.includes('high') || lower.includes('correct') || lower.includes('fidelity') || lower.includes('verified') || lower.includes(' soc-2') || lower.includes('production-grade')) {
            return <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />;
        }
        if (lower.includes('drift') || lower.includes('null') || lower.includes('variation') || lower.includes('noise') || lower.includes('skewed') || lower.includes('risk')) {
            return <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />;
        }
        return <Info className="h-3 w-3 text-blue-400 shrink-0 mt-0.5" />;
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-background/50 border-border overflow-hidden shadow-none">
                <CardHeader className="py-3 px-5 bg-muted/20 border-b border-border">
                    <CardTitle className="text-[11px] font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                        <BrainCircuit className="h-3.5 w-3.5 text-blue-500" />
                        Reasoning
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                    <ul className="space-y-3">
                        {reasoning.map((r, i) => (
                            <li key={i} className="flex gap-2 text-[11px] font-medium leading-tight text-muted-foreground">
                                {getReasoningIcon(r)}
                                {r}
                            </li>
                        ))}
                        {reasoning.length === 0 && (
                            <li className="text-[11px] text-muted-foreground italic">No reasoning provided.</li>
                        )}
                    </ul>
                </CardContent>
            </Card>

            <Card className="bg-destructive/5 border-destructive/15 overflow-hidden shadow-none">
                <CardHeader className="py-3 px-5 bg-destructive/10 border-b border-destructive/10">
                    <CardTitle className="text-[11px] font-black text-destructive uppercase tracking-widest flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Critical Risks
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                    <ul className="space-y-3">
                        {risks.map((r, i) => (
                            <li key={i} className="flex gap-2 text-[11px] font-bold leading-tight text-destructive/90">
                                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                {r}
                            </li>
                        ))}
                        {risks.length === 0 && (
                            <li className="text-[11px] text-muted-foreground italic">No critical risks identified.</li>
                        )}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
