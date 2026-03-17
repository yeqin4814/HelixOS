"use client"

import { FileText } from "lucide-react"

interface ProtocolIdentityProps {
    description: string;
    onChange: (desc: string) => void;
}

export function ProtocolIdentity({ description, onChange }: ProtocolIdentityProps) {
    return (
        <section>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800 dark:text-slate-100">
                <FileText className="h-5 w-5 text-indigo-500" />
                Protocol Identity
            </h3>
            <div className="grid gap-6 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1" htmlFor="protocol-desc">
                        Description
                    </label>
                    <textarea 
                        id="protocol-desc"
                        name="protocol-description"
                        className="w-full min-h-[80px] bg-transparent border-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 rounded-lg resize-none text-slate-700 dark:text-slate-300 placeholder:text-slate-400 p-2"
                        placeholder="State the primary research objective and clinical significance…"
                        value={description}
                        onChange={(e) => onChange(e.target.value)}
                        spellCheck={true}
                    />
                </div>
            </div>
        </section>
    )
}
