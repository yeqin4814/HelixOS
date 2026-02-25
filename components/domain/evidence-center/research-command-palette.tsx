"use client"

import * as React from "react"
import {
    Calculator,
    Calendar,
    CreditCard,
    Settings,
    Smile,
    User,
    Database,
    Zap,
    Target,
    FileText,
    Search,
    Plus,
    Activity
} from "lucide-react"

import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/components/ui/command"

export function ResearchCommandPalette() {
    const [open, setOpen] = React.useState(false)

    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener("keydown", down)
        return () => document.removeEventListener("keydown", down)
    }, [])

    return (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <CommandInput placeholder="Search assets, studies, or trigger an agent..." />
            <CommandList className="no-scrollbar">
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup heading="Research Actions">
                    <CommandItem className="flex items-center gap-3 p-3">
                        <Plus className="h-4 w-4 text-primary" />
                        <span className="font-medium">Define New Cohort</span>
                        <CommandShortcut>⌘N</CommandShortcut>
                    </CommandItem>
                    <CommandItem className="flex items-center gap-3 p-3">
                        <Zap className="h-4 w-4 text-fuchsia-500" />
                        <span className="font-medium">Trigger Causal Inference</span>
                        <CommandShortcut>⌘I</CommandShortcut>
                    </CommandItem>
                    <CommandItem className="flex items-center gap-3 p-3">
                        <FileText className="h-4 w-4 text-emerald-500" />
                        <span className="font-medium">Draft CSR Section</span>
                    </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Databases & Studies">
                    <CommandItem className="flex items-center gap-3 p-3">
                        <Database className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">Synthetic MM Registry v2</span>
                    </CommandItem>
                    <CommandItem className="flex items-center gap-3 p-3">
                        <Target className="h-4 w-4 text-amber-500" />
                        <span className="font-medium">GLP-1 Weight Loss Study</span>
                    </CommandItem>
                    <CommandItem className="flex items-center gap-3 p-3">
                        <Activity className="h-4 w-4 text-purple-500" />
                        <span className="font-medium">PFS Endpoint Validation</span>
                    </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="System">
                    <CommandItem className="flex items-center gap-3 p-3">
                        <Settings className="h-4 w-4" />
                        <span className="font-medium">Settings</span>
                        <CommandShortcut>⌘S</CommandShortcut>
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </CommandDialog>
    )
}
