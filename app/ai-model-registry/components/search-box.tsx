"use client"

import React, { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/atomic/input"
import { ModelSearchOverlay } from "./model-search-overlay"

export function RegistrySearchBox({ onSelect }: { onSelect: (model: any) => void }) {
    const [tempQuery, setTempQuery] = useState("")

    return (
        <div className="relative group z-40">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
                placeholder="Search enterprise models…"
                className="pl-9 h-10 rounded-xl border-border/50 focus:border-primary/50 bg-background/50"
                value={tempQuery}
                onChange={(e) => setTempQuery(e.target.value)}
            />
            <ModelSearchOverlay 
                query={tempQuery} 
                onClose={() => setTempQuery("")}
                onSelect={onSelect}
            />
        </div>
    )
}
