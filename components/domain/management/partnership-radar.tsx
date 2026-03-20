"use client"

import React from 'react';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';

export interface RadarData {
    subject: string;
    A: number;
    fullMark: number;
}

interface PartnershipRadarProps {
    data: RadarData[];
    vendorName: string;
}

export function PartnershipRadar({ data, vendorName }: PartnershipRadarProps) {
    if (!data || data.length === 0) return null;

    return (
        <div className="h-full w-full flex flex-col items-center justify-center p-2 text-muted-foreground">
            <div className="mb-4 text-center">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 mb-1">Partnership Readiness</h4>
                <p className="text-sm font-bold text-foreground truncate max-w-[200px]">{vendorName}</p>
            </div>

            <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                        <PolarGrid stroke="hsl(var(--border))" />
                        <PolarAngleAxis
                            dataKey="subject"
                            tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 700, opacity: 0.8 }}
                        />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} stroke="transparent" />
                        <Radar
                            name={vendorName}
                            dataKey="A"
                            stroke="hsl(var(--primary))"
                            fill="hsl(var(--primary))"
                            fillOpacity={0.4}
                            isAnimationActive={true}
                            animationDuration={500}
                        />
                    </RadarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 w-full">
                {data.map((item) => (
                    <div key={item.subject} className="flex flex-col">
                        <span className="text-[9px] text-muted-foreground/60 uppercase font-black tracking-widest">{item.subject}</span>
                        <span className="text-xs font-bold text-foreground font-variant-numeric-tabular-nums">{item.A}/100</span>
                        <div className="h-1 w-full bg-muted/40 rounded-full mt-1.5 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${item.A}%` }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                className="h-full bg-primary"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// LSP Fix: Adding a sub-component for the score list to allow reuse independent of the chart
export function PartnershipScoreList({ data }: { data: RadarData[] }) {
    return (
        <div className="grid grid-cols-2 gap-4 w-full">
            {data.map((item) => (
                <div key={item.subject} className="flex flex-col">
                    <span className="text-[9px] text-muted-foreground/60 uppercase font-black tracking-widest">{item.subject}</span>
                    <span className="text-xs font-bold text-foreground font-variant-numeric-tabular-nums">{item.A}/100</span>
                    <div className="h-1 w-full bg-muted/40 rounded-full mt-1.5 overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${item.A}%` }} />
                    </div>
                </div>
            ))}
        </div>
    );
}
