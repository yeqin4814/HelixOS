"use client"

import { Shield, ShieldAlert, CheckCircle2, AlertTriangle } from "lucide-react"

export function SystemGuardrails() {
    return (
        <div className="h-full flex flex-col pt-2 bg-white rounded-xl">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-rose-500" />
                    Deterministic Guardrails
                </h2>
                <p className="text-sm text-slate-500 font-medium">Hard-coded bounds preventing LLM hallucination damage and enforcing infosec rules.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 overflow-y-auto">
                <GuardrailCard
                    name="Data Exfiltration Barrier"
                    description="Prevents agents from emailing, exporting, or writing raw PII/PHI datasets to external IP ranges."
                    status="Active"
                    blockedCount={34}
                    risk="Critical"
                />
                <GuardrailCard
                    name="SQL Mutation Lock"
                    description="Intercepts and drops any autonomous query attempting to DROP, ALTER, or UPDATE tables outside of permitted sandbox spaces."
                    status="Active"
                    blockedCount={12}
                    risk="Critical"
                />
                <GuardrailCard
                    name="Rate Limit Enforcer (API)"
                    description="Circuit breaker that pauses agents making more than 50 API calls to core banking systems per minute."
                    status="Warning"
                    blockedCount={189}
                    risk="High"
                />
                <GuardrailCard
                    name="Output Sanitization (PII)"
                    description="Regex and Named Entity Recognition pipeline masking any accidental PHI/PII in agentic summary outputs."
                    status="Active"
                    blockedCount={8}
                    risk="High"
                />
            </div>
        </div>
    )
}

interface GuardrailProps {
    name: string;
    description: string;
    status: "Active" | "Warning" | "Inactive";
    blockedCount: number;
    risk: "Critical" | "High" | "Medium" | "Low";
}

function GuardrailCard({ name, description, status, blockedCount, risk }: GuardrailProps) {
    const isWarning = status === "Warning"

    return (
        <div className={`p-5 rounded-xl border ${isWarning ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-white'} shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group`}>
            {/* Status indicator line */}
            <div className={`absolute top-0 left-0 w-1 h-full ${isWarning ? 'bg-amber-400' : 'bg-emerald-500'}`} />

            <div className="flex items-start justify-between mb-3 pl-2">
                <h3 className="font-bold text-slate-900">{name}</h3>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{risk}</span>
                    {isWarning ? (
                        <ShieldAlert className="h-4 w-4 text-amber-500" />
                    ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    )}
                </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-6 pl-2">{description}</p>

            <div className="pl-2 flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-100" />
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-md border border-rose-100">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {blockedCount} Intrusions Blocked
                </div>
            </div>
        </div>
    )
}
