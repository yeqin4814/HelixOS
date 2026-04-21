"use client"

import React from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/atomic/card"
import { QUICK_STATS } from "../constants/competitors"

export function QuickStats() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {QUICK_STATS.map((stat, i) => (
                <Card key={i} className="bg-slate-900/40 border-slate-800 backdrop-blur-md text-left group hover:bg-slate-900/60 transition-colors">
                    <CardHeader className="pb-2">
                        <stat.icon className={`w-4 h-4 ${stat.color} mb-2 group-hover:scale-110 transition-transform`} />
                        <CardTitle className="text-[10px] uppercase text-slate-500 font-black tracking-widest">
                            {stat.label}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-white tracking-tighter italic">
                            {stat.value}
                        </div>
                        <div className="text-[10px] text-slate-600 font-bold mt-1 uppercase tracking-tighter italic">
                            {stat.detail}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
