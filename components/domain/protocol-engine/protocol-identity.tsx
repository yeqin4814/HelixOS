"use client"

import { FileText } from "lucide-react"

interface ProtocolIdentityProps {
    description: string;
    onChange: (desc: string) => void;
}

export function ProtocolIdentity({ description, onChange }: ProtocolIdentityProps) {
    return (
        <section className="space-y-6">
            <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-slate-800 dark:text-white uppercase tracking-tight">
                <FileText className="h-6 w-6 text-primary" />
                Strategic Protocol Narrative
            </h3>
            <div className="group relative bg-[#0D0E15] border border-white/5 rounded-3xl p-8 transition-all duration-500 hover:border-primary/30 hover:shadow-premium shadow-lg">
                <div className="space-y-4">
                    <label className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-[0.2em] group-hover:text-primary transition-colors" htmlFor="protocol-desc">
                        Scientific Methodology Abstract
                    </label>
                    <textarea 
                        id="protocol-desc"
                        name="protocol-description"
                        className="w-full min-h-[120px] bg-transparent border-none focus-visible:ring-0 rounded-none resize-none text-slate-200 placeholder:text-slate-700 font-medium leading-relaxed p-0 selection:bg-primary/30 text-lg"
                        placeholder="State the primary research objective and clinical significance…"
                        value={description}
                        onChange={(e) => onChange(e.target.value)}
                        spellCheck={true}
                    />
                    <div className="flex items-center justify-between pt-4 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest italic">Institutional Record</span>
                        <div className="flex gap-1">
                            <div className="h-1 w-4 rounded-full bg-primary/20" />
                            <div className="h-1 w-8 rounded-full bg-primary/40" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
