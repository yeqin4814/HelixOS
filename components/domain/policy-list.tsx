"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { MoreHorizontal, PlayCircle, Edit3, ShieldAlert } from "lucide-react"

interface Policy {
    id: string
    name: string
    description: string
    status: "Active" | "Draft" | "Archived"
    riskLevel: "High" | "Medium" | "Low"
    lastUpdated: string
    author: string
}

const getStatusColor = (status: Policy["status"]) => {
    switch (status) {
        case "Active":
            return "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border-emerald-200"
        case "Draft":
            return "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border-amber-200"
        case "Archived":
            return "bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200"
        default:
            return "secondary"
    }
}

const getRiskIcon = (level: Policy["riskLevel"]) => {
    switch (level) {
        case "High": return <ShieldAlert className="h-4 w-4 text-destructive" />
        default: return null
    }
}

export function PolicyList({ policies }: { policies: Policy[] }) {
    const { showToast } = useToast()
    return (
        <div className="rounded-xl border border-border bg-card shadow-sm">
            <div className="p-6 border-b border-border flex justify-between items-center">
                <div>
                    <h3 className="font-heading font-semibold text-lg">Policy Library</h3>
                    <p className="text-sm text-muted-foreground">Manage governance rules and access controls.</p>
                </div>
                <Button onClick={() => showToast({ title: "New Policy", description: "Opening Policy Studio...", type: "info" })}>
                    Create New Policy
                </Button>
            </div>
            <div className="divide-y divide-border">
                {policies.map((policy) => (
                    <div key={policy.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors group">
                        <div className="flex-1 min-w-0 pr-4">
                            <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium truncate text-foreground">{policy.name}</h4>
                                <Badge variant="outline" className={getStatusColor(policy.status)}>
                                    {policy.status}
                                </Badge>
                                {policy.riskLevel === "High" && (
                                    <Badge variant="outline" className="border-destructive/30 text-destructive gap-1 pl-1">
                                        <ShieldAlert className="h-3 w-3" /> High Risk
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{policy.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                <span>Updated: {policy.lastUpdated}</span>
                                <span>Author: {policy.author}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="sm" className="h-8 gap-2 text-primary" onClick={() => showToast({ title: "Simulation Started", description: `Running stress test against ${policy.name}`, type: "info" })}>
                                <PlayCircle className="h-4 w-4" />
                                Simulate
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => showToast({ title: "Edit Policy", description: `Drafting modifications for ${policy.name}`, type: "info" })}>
                                <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => showToast({ title: "Policy Options", description: "Opening advanced options menu...", type: "info" })}>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
