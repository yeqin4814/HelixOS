"use client"

import { Key, ShieldCheck, Clock, Check, X } from "lucide-react"

export function AccessProvisioning() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <Key className="h-5 w-5 text-amber-500" />
                    Access Provisioning Dashboard
                </h2>
                <p className="text-sm text-slate-500 font-medium">Review and authorize escalated data access requests.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 overflow-y-auto">
                <AccessRequestCard
                    user="Michael Chang"
                    role="Data Scientist"
                    asset="Raw Financials Q3 (Tier 1)"
                    reason="Training specialized ML forecasting model for Q4 predictive analytics."
                    duration="Temporary (30 Days)"
                    riskLevel="High"
                />
                <AccessRequestCard
                    user="Sarah Jenkins"
                    role="Marketing Analyst"
                    asset="Customer Demographics (PII-Masked)"
                    reason="Campaign demographic targeting analysis."
                    duration="Permanent"
                    riskLevel="Low"
                />
            </div>
        </div>
    )
}

function AccessRequestCard({ user, role, asset, reason, duration, riskLevel }: any) {
    const isHighRisk = riskLevel === "High"

    return (
        <div className={`flex flex-col rounded-xl border bg-white shadow-sm hover:shadow-md transition-all p-5 ${isHighRisk ? 'border-amber-200' : 'border-slate-200'}`}>
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">{user}</h3>
                    <p className="text-xs text-slate-500">{role}</p>
                </div>
                {isHighRisk ? (
                    <div className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider">High Risk</div>
                ) : (
                    <div className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">Low Risk</div>
                )}
            </div>

            <div className="mb-4">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Requested Asset</div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                    <ShieldCheck className={`h-4 w-4 ${isHighRisk ? 'text-amber-500' : 'text-slate-400'}`} />
                    {asset}
                </div>
            </div>

            <div className="mb-4 flex-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Business Justification</div>
                <p className="text-xs text-slate-600 leading-relaxed italic border-l-2 border-slate-200 pl-2">"{reason}"</p>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-4">
                <Clock className="h-3 w-3" />
                {duration}
            </div>

            <div className="grid grid-cols-2 gap-2 mt-auto">
                <button className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold text-slate-600 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 transition-colors">
                    <X className="h-3.5 w-3.5" />
                    Deny
                </button>
                <button className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm">
                    <Check className="h-3.5 w-3.5" />
                    Approve
                </button>
            </div>
        </div>
    )
}
