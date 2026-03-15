"use client"

import { motion } from "framer-motion"
import { Shield, Lock, EyeOff, CheckCircle2, AlertTriangle } from "lucide-react"

export function PolicyDrill({ data }: { data?: any }) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 text-white shadow-xl shadow-slate-900/20">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-blue-500 flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-black">Active Guardrails</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Helix Compliance Core</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Enforcement Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { icon: EyeOff, label: "PII Masking", value: "Automatic", status: "Enabled", color: "text-blue-500" },
          { icon: Lock, label: "EHR Auth Flow", value: "Multi-Factor", status: "Active", color: "text-purple-500" },
          { icon: CheckCircle2, label: "CDISC Compliance", value: "v1.7 Verified", status: "Passing", color: "text-emerald-500" },
          { icon: AlertTriangle, label: "HIPAA Boundary", value: "Standard", status: "Monitoring", color: "text-amber-500" },
        ].map((policy, i) => (
          <div key={i} className="p-4 rounded-2xl bg-card border border-border flex items-center gap-4 hover:shadow-md transition-all">
            <div className={cn("h-8 w-8 rounded-lg bg-muted flex items-center justify-center", policy.color)}>
              <policy.icon className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">{policy.label}</span>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">{policy.value}</span>
                <span className={cn("text-[9px] font-black uppercase tracking-widest", policy.color)}>{policy.status}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="h-4 w-4 text-red-500" />
          <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500">Security Exception Log</h4>
        </div>
        <div className="p-3 rounded-xl bg-red-500/5 text-[11px] font-medium text-red-700/80 leading-relaxed">
          No active security exceptions found in the last 24 hours. Policy Sentinel has successfully intercepted 3 unauthorized export attempts.
        </div>
      </div>
    </div>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
