"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Score } from "@/lib/agents/agentic-dqm/types";
import { motion } from "framer-motion";

interface ScoreCircleProps {
    score: Score;
    verdict: 'FIT' | 'CONDITIONAL' | 'UNFIT' | string;
}

/**
 * SRP: Component for rendering the circular Data Trust Score.
 */
export function ScoreCircle({ score, verdict }: ScoreCircleProps) {
    const radius = 48;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (circumference * score) / 100;

    return (
        <Card className="md:col-span-1 border-border relative overflow-hidden bg-background/50 shadow-none">
            <CardHeader className="p-5">
                <CardTitle className="text-[12px] font-black text-foreground uppercase tracking-widest">Data Trust Score</CardTitle>
                <CardDescription className="text-[12px] font-bold text-muted-foreground uppercase tracking-tight">Overall Fit-for-Purpose</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pt-0 pb-6">
                <div className="relative h-28 w-28 flex items-center justify-center">
                    <svg className="h-full w-full rotate-[-90deg]">
                        <circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="8"
                            className="text-muted/30"
                        />
                        <motion.circle
                            cx="56"
                            cy="56"
                            r={radius}
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="8"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: offset }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            strokeLinecap="round"
                            className="text-blue-500"
                        />
                    </svg>
                    <span className="absolute text-3xl font-black text-foreground italic">{score}</span>
                </div>
                <Badge className={cn(
                    "mt-6 font-black uppercase tracking-tighter text-[11px] px-3 py-1 ring-1",
                    verdict === 'FIT' ? "bg-emerald-50 text-emerald-700 ring-emerald-100" :
                        verdict === 'UNFIT' ? "bg-red-50 text-red-700 ring-red-100" :
                            "bg-amber-50 text-amber-700 ring-amber-100"
                )}>
                    {verdict}
                </Badge>
            </CardContent>
        </Card>
    );
}
