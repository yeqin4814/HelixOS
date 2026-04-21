"use client"

import React from "react"
import Link from "next/link"
import { Activity, AlertTriangle, Zap, Eye, ScrollText, ChevronRight, ShieldAlert } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"

interface SafetyResultsProps {
  showResults: boolean
  activeData: any
}

export function SafetyResults({ showResults, activeData }: SafetyResultsProps) {
  if (!showResults) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] border border-dashed border-zinc-800 rounded-[3rem] bg-zinc-900/40 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative">
          <div className="absolute inset-0 blur-3xl bg-cyan-500/10 animate-pulse rounded-full" />
          <ShieldAlert className="w-20 h-20 text-zinc-900 relative z-10 transition-transform group-hover:scale-110 duration-700" />
        </div>
        <h3 className="text-xl font-bold text-zinc-700 mt-8 uppercase tracking-widest italic group-hover:text-zinc-500 transition-colors">Prophetic Engine Awaiting Input</h3>
        <p className="text-zinc-800 text-[10px] mt-2 max-w-sm text-center font-black uppercase tracking-tighter italic">
          The Safety Oracle uses deep generative models to cross-reference SAR patterns. Submit a candidate structure for analysis.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-1000">
      <div className="grid grid-cols-3 gap-6">
        {[
          { label: "Overall Safety Score", value: activeData?.score || 88, color: "from-emerald-600 to-emerald-400", icon: Activity },
          { label: "Predictive Hazard Ratio", value: activeData?.score < 40 ? 82 : 12, color: activeData?.score < 40 ? "from-rose-600 to-rose-400" : "from-amber-600 to-amber-400", icon: AlertTriangle },
          { label: "Structural Compliance", value: activeData?.score || 74, color: "from-cyan-600 to-cyan-400", icon: Zap },
        ].map((stat, i) => (
          <Card key={i} className="bg-zinc-900/50 border-zinc-800 overflow-hidden group relative hover:scale-[1.03] transition-transform duration-500">
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <stat.icon className="w-6 h-6 text-zinc-600 group-hover:text-white transition-colors" />
                <span className="text-3xl font-mono font-black italic tracking-tighter text-zinc-100">{stat.value}%</span>
              </div>
              <p className="text-[10px] text-zinc-600 mb-6 uppercase tracking-widest font-black leading-none">{stat.label}</p>
              <Progress value={stat.value} className="h-1 bg-zinc-800 rounded-full" indicatorClassName={cn("bg-gradient-to-r shadow-2xl", stat.color)} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-sm font-black uppercase tracking-widest italic flex items-center gap-3">
            <ScrollText className="w-4 h-4 text-cyan-500" />
            Structural Alert Analysis: <span className="text-cyan-500">{activeData?.name}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(activeData?.findings || []).map((row: any, i: number) => (
              <div key={i} className="p-6 rounded-2xl bg-black/40 border border-zinc-900 flex items-start gap-6 hover:border-zinc-800 transition-all hover:-translate-x-1 group">
                <div className={cn(
                  "w-1.5 h-14 rounded-full shadow-lg transition-transform group-hover:scale-y-110",
                  row.status === "positive" ? "bg-emerald-500" : row.risk === "Critical" ? "bg-rose-500" : "bg-amber-500"
                )} />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-[13px] uppercase tracking-tighter italic text-zinc-300">{row.component}</h4>
                    <Badge className={cn(
                      row.status === "positive" ? "bg-emerald-500/10 text-emerald-400" : row.risk === "Critical" ? "bg-rose-500/10 text-rose-400" : "bg-amber-500/10 text-amber-400",
                      "border-none text-[9px] font-black uppercase tracking-widest px-3 h-6"
                    )}>
                      {row.risk} Risk
                    </Badge>
                  </div>
                  <p className="text-[11px] text-zinc-600 leading-relaxed font-mono italic">
                    {row.prediction}
                  </p>
                </div>
                <button className="text-zinc-800 hover:text-cyan-500 p-2 transition-colors">
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
          {showResults && (
            <Link href="/research-lab/red-team" className="block w-full pt-8">
              <Button className="w-full bg-rose-600/10 border border-rose-500/50 text-rose-400 hover:bg-rose-600/20 gap-3 font-black text-[10px] uppercase tracking-[0.2em] h-14 rounded-2xl shadow-xl shadow-rose-900/10 transition-all hover:scale-[1.01] active:scale-95">
                <ShieldAlert className="w-4 h-4" />
                Simulate Regulatory Red Team
                <ChevronRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
