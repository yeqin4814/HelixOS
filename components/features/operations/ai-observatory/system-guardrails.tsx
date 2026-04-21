"use client"

import { Shield, ShieldAlert, CheckCircle2, AlertTriangle } from "lucide-react"

export function SystemGuardrails() {
    return (
        <div className="h-full flex flex-col pt-4 bg-transparent">
            <div className="mb-8 px-6">
                <h2 className="text-xl font-heading font-black tracking-tight flex items-center gap-3">
                    <Shield className="h-6 w-6 text-rose-500 animate-[pulse_3s_infinite]" />
                    Deterministic Guardrails
                </h2>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-widest opacity-70 mt-1">Hard-coded boundaries preventing LLM deviation and enforcing global security policies.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 overflow-y-auto flex-1 min-h-0">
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
        <div className={`p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group hover:scale-[1.02] ${
            isWarning 
                ? 'border-warning/30 bg-warning/5 shadow-[0_0_20px_rgba(245,158,11,0.05)]' 
                : 'border-border/50 bg-card/40 shadow-premium'
        }`}>
            {/* Status indicator line */}
            <div className={`absolute top-0 left-0 w-1.5 h-full ${isWarning ? 'bg-warning shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-success shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`} aria-label={isWarning ? 'Warning status' : 'Active status'} />

            <div className="flex items-start justify-between mb-4 pl-3">
                <h3 className="font-black text-foreground tracking-tight text-sm uppercase">{name}</h3>
                <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 bg-muted/50 border border-border/30 px-2 py-0.5 rounded-md">{risk}</span>
                    {isWarning ? (
                        <ShieldAlert className="h-4 w-4 text-warning" />
                    ) : (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                    )}
                </div>
            </div>

            <p className="text-[11px] text-muted-foreground/80 leading-relaxed mb-6 pl-3 font-medium">{description}</p>

            <div className="pl-3 flex items-center gap-3">
                <div className="flex-1 h-px bg-border/30" />
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-rose-500 bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {blockedCount} Intrusions Blocked
                </div>
            </div>
        </div>
    )
}
