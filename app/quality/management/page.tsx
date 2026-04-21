"use client"

import { Card } from "@/components/atomic/card"
import { Settings2, BookOpen, ShieldCheck } from "lucide-react"

export default function QualityManagementPage() {
    return (
        <div className="grid gap-6 md:grid-cols-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="p-6 cursor-pointer hover:border-primary transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Settings2 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Rule Configuration</h3>
                <p className="text-muted-foreground text-sm">Create and edit data quality rules, set thresholds, and assign owners.</p>
            </Card>

            <Card className="p-6 cursor-pointer hover:border-primary transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Quality Standards</h3>
                <p className="text-muted-foreground text-sm">Define organizational data quality standards and policies.</p>
            </Card>

            <Card className="p-6 cursor-pointer hover:border-primary transition-colors group">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Remediation Workflows</h3>
                <p className="text-muted-foreground text-sm">Configure automated remediation workflows for common quality issues.</p>
            </Card>
        </div>
    )
}
