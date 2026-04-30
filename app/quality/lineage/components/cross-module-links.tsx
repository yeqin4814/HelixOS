"use client"

import { Shield } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface CrossModuleLink {
    label: string
    module: string
    color: string
}

interface CrossModuleLinksProps {
    links: CrossModuleLink[]
}

export function CrossModuleLinks({ links }: CrossModuleLinksProps) {
    return (
        <div className="rounded-lg border border-border bg-card overflow-hidden shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
                <Shield className="h-4 w-4 text-primary" />
                <h3 className="text-xs font-bold font-heading">Cross-Module Links</h3>
            </div>
            <div className="space-y-2">
                {links.map((link, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group">
                        <span className="text-[11px] text-muted-foreground group-hover:text-foreground transition-colors">
                            {link.label}
                        </span>
                        <Badge variant="outline" className={cn("text-[9px]", link.color)}>
                            {link.module}
                        </Badge>
                    </div>
                ))}
            </div>
        </div>
    )
}
