"use client"

import React from 'react';
import { motion } from 'framer-motion';

interface BenchmarkVizProps {
    scores: {
        reasoning: number;
        extraction: number;
        speed: number;
    };
}

export function BenchmarkViz({ scores }: BenchmarkVizProps) {
    const bars = [
        { label: 'Reasoning', value: scores.reasoning, color: 'bg-indigo-500' },
        { label: 'Extraction', value: scores.extraction, color: 'bg-emerald-500' },
        { label: 'Speed', value: scores.speed, color: 'bg-amber-500' }
    ];

    return (
        <div className="space-y-6">
            {bars.map((bar) => (
                <div key={bar.label} className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase">{bar.label}</span>
                        <span className="text-[11px] font-bold font-variant-numeric-tabular-nums">{bar.value}%</span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.value}%` }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className={`h-full ${bar.color}`}
                        />
                    </div>
                </div>
            ))}

            {/* Legend / Info */}
            <div className="grid grid-cols-3 gap-2 pt-4">
                <div className="text-[8px] text-muted-foreground leading-tight italic">
                    Logic consistency & complex chain-of-thought metrics.
                </div>
                <div className="text-[8px] text-muted-foreground leading-tight italic border-l border-border pl-2">
                    Entity recognition & structured data accuracy.
                </div>
                <div className="text-[8px] text-muted-foreground leading-tight italic border-l border-border pl-2">
                    Tokens per second & time-to-first-token.
                </div>
            </div>
        </div>
    );
}
