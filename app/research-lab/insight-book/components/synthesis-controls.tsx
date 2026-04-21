"use client"

import React from "react"
import { Zap, History } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"

export function SynthesisControls() {
    return (
        <Card className="bg-card/50 border-border backdrop-blur-3xl rounded-[1.5rem] shadow-xl relative overflow-hidden group text-left">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Zap className="w-24 h-24 text-primary group-hover:scale-110 transition-transform duration-700" />
            </div>
            
            <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 font-bold text-foreground uppercase tracking-wider relative z-10">
                    <Zap className="w-4 h-4 text-primary animate-pulse" />
                    Synthesis Controls
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 relative z-10 p-6">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">Dossier Depth</p>
                        <div className="flex gap-2">
                            <Button size="sm" variant="secondary" className="flex-1 h-9 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all">Concise</Button>
                            <Button size="sm" className="flex-1 h-9 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all bg-primary hover:bg-primary/90 text-primary-foreground">Comp.</Button>
                            <Button size="sm" variant="secondary" className="flex-1 h-9 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all">Full</Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">Target Stakeholder</p>
                        <select className="w-full bg-accent/50 border border-border rounded-xl p-3 text-xs text-foreground font-bold uppercase tracking-tight focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer hover:bg-accent transition-colors">
                            <option>Portfolio Review Board (PRB)</option>
                            <option>Investigational New Drug (IND) Team</option>
                            <option>Commercial Strategy Lead</option>
                            <option>Chief Scientific Officer</option>
                        </select>
                    </div>
                </div>

                <div className="p-6 rounded-[1.5rem] bg-accent/30 border border-border space-y-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest leading-none">Nexus Integrity</span>
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20 text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-lg">Verified</Badge>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm font-bold tracking-tight leading-none">
                            <span className="text-muted-foreground">Cross-Module Alignment</span>
                            <span className="text-foreground">94%</span>
                        </div>
                        <Progress value={94} className="h-1.5 bg-accent" indicatorClassName="bg-success" />
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed uppercase font-bold tracking-tight text-center">
                        Knowledge Graph synchronized with 5 modules.
                    </p>
                </div>

                <Button variant="outline" className="w-full border-border text-muted-foreground gap-3 font-bold h-10 text-[10px] uppercase tracking-widest rounded-xl transition-all hover:bg-accent">
                    <History className="w-4 h-4" />
                    View History
                </Button>
            </CardContent>
        </Card>
    )
}
