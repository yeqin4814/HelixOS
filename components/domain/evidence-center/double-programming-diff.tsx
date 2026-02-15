"use client"

import { Code2, FileCode, CheckCircle2, ChevronRight, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Script {
    language: string
    description: string
    code: string
}

interface DoubleProgrammingDiffProps {
    methodName: string
    primaryScript: Script
    validationScript: Script
    rationale: string
    onReconcile: () => void
}

export function DoubleProgrammingDiff({
    methodName,
    primaryScript,
    validationScript,
    rationale,
    onReconcile
}: DoubleProgrammingDiffProps) {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-[#1E293B]">Double Programming Reconciliation</h2>
                    <p className="text-[#64748B]">Compare the primary R analysis against the independent Python validation.</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold uppercase tracking-widest rounded-full flex items-center gap-1.5">
                        <AlertTriangle className="h-3 w-3" />
                        Pending Reconciliation
                    </span>
                    <Button onClick={onReconcile} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
                        Reconcile & Lock Design
                        <CheckCircle2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Primary Script (R) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 border border-blue-100 rounded-t-2xl">
                        <FileCode className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-bold text-blue-900 uppercase tracking-tight">Primary: {primaryScript.language}</span>
                    </div>
                    <div className="p-6 rounded-b-2xl bg-slate-900 text-slate-300 font-mono text-xs border-x border-b border-slate-800 shadow-xl overflow-x-auto min-h-[300px]">
                        <div className="text-slate-500 mb-4 italic text-[10px] border-b border-slate-800 pb-2">
                            {primaryScript.description}
                        </div>
                        <pre className="whitespace-pre-wrap leading-relaxed">
                            {primaryScript.code}
                        </pre>
                    </div>
                </div>

                {/* Validation Script (Python) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-t-2xl">
                        <Code2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-sm font-bold text-emerald-900 uppercase tracking-tight">Validation: {validationScript.language}</span>
                    </div>
                    <div className="p-6 rounded-b-2xl bg-slate-950 text-slate-400 font-mono text-xs border-x border-b border-slate-900 shadow-xl overflow-x-auto min-h-[300px]">
                        <div className="text-slate-600 mb-4 italic text-[10px] border-b border-slate-900 pb-2">
                            {validationScript.description}
                        </div>
                        <pre className="whitespace-pre-wrap leading-relaxed">
                            {validationScript.code}
                        </pre>
                    </div>
                </div>
            </div>

            {/* Rationale Logic */}
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-blue-600 shadow-sm">
                    <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-sm font-bold text-[#1E293B]">Double Programming Rationale</h4>
                    <p className="text-xs text-[#64748B] leading-relaxed italic">
                        "{rationale}"
                    </p>
                </div>
            </div>
        </div>
    )
}
