"use client"

import React from "react"
import { ShieldAlert, Settings, Database } from "lucide-react"
import { Button } from "@/components/atomic/button"

export function SafetyHeader() {
  return (
    <div className="flex items-center justify-between mb-10 text-left">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-cyan-500 font-mono text-sm tracking-tighter uppercase mb-1">
          <ShieldAlert className="w-4 h-4" />
          <span>Safety Oracle (SAR-Safety Bridge)</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent italic">
          Prophetic Safety Analysis
        </h1>
        <p className="text-zinc-400 max-w-2xl italic font-medium">
          Predict potential adverse events and toxicity profiles by analyzing molecular structure against global therapeutic class toxicities.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 h-12 rounded-lg px-6 font-bold text-xs uppercase tracking-widest">
          <Settings className="w-4 h-4 mr-2" />
          Config
        </Button>
        <Button className="bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-900/20 h-12 rounded-lg px-6 font-bold text-xs uppercase tracking-widest">
          <Database className="w-4 h-4 mr-2" />
          Update Training Set
        </Button>
      </div>
    </div>
  )
}
