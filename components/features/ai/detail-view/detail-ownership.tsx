"use client"

import { Users } from "lucide-react"
import { Separator } from "@/components/atomic/separator"
import { AIModel } from "../../model-card"

export function ModelDetailOwnership({ model }: { model: AIModel }) {
    return (
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Model Ownership
            </h3>
            <Separator />
            <div className="space-y-6">
                <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">Internal Stewardship Team</span>
                    <div className="space-y-2">
                        {model.team?.internal.map((member, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-xs font-black uppercase shadow-sm">
                                    {member.substring(0, 2)}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-foreground">{member}</span>
                                    <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-tighter">Helix Authorized Team</span>
                                </div>
                            </div>
                        )) || <span className="text-xs italic text-muted-foreground">Internal team attribution missing.</span>}
                    </div>
                </div>

                {model.team?.external && model.team.external.length > 0 && (
                    <div className="space-y-3 pt-6 border-t border-dashed">
                        <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">External Collaborators</span>
                        <div className="space-y-2">
                            {model.team.external.map((partner, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-500/10 text-slate-500 border border-slate-500/20 text-xs font-black uppercase shadow-sm">
                                        {partner.substring(0, 2)}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-foreground">{partner}</span>
                                        <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-tighter">Academic/Industry Partner</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
