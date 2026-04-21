"use client"

import * as React from "react"
import {
    Settings,
    Database,
    Zap,
    Target,
    FileText,
    Plus,
    Activity,
    Loader2,
    Sparkles,
    ArrowRight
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
} from "@/components/atomic/command"
import { searchGlobalAction } from "@/lib/actions/search-actions"
import { ReasoningTrace } from "../semantic/ReasoningTrace"
import { Badge } from "@/components/atomic/badge"

export function ResearchCommandPalette() {
    const [open, setOpen] = React.useState(false)
    const [query, setQuery] = React.useState("")
    const [isLoading, setIsLoading] = React.useState(false)
    const [result, setResult] = React.useState<any>(null)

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

    const handleSearch = async (value: string) => {
        setQuery(value)
        if (value.length < 3) return

        setIsLoading(true)
        try {
            const response = await searchGlobalAction(value)
            if (response.success) {
                setResult(response)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <CommandInput
                placeholder="Ask Helix AI to find assets, studies, or automate tasks..."
                value={query}
                onValueChange={handleSearch}
            />
            <CommandList className="no-scrollbar max-h-[450px]">
                {isLoading && (
                    <div className="p-4 flex flex-col items-center justify-center gap-3 animate-pulse">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <p className="text-xs text-muted-foreground font-medium">Search Agent is reasoning...</p>
                    </div>
                )}

                {!isLoading && result && (
                    <div className="p-4 bg-muted/20 border-b border-border">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Synthesis</span>
                            <Badge variant="outline" className="text-[9px] h-4 ml-auto bg-primary/5 border-primary/20 text-primary">
                                {result.state?.intent || 'Search'}
                            </Badge>
                        </div>
                        <p className="text-sm leading-relaxed mb-3">{result.text}</p>

                        {result.state?.results?.semanticActions && (
                            <ReasoningTrace toolCalls={result.state.results.semanticActions} />
                        )}
                    </div>
                )}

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
                        <FileText className="h-4 w-4 text-success" />
                        <span className="font-medium">Draft CSR Section</span>
                    </CommandItem>
                </CommandGroup>

                {!result && (
                    <>
                        <CommandSeparator />
                        <CommandGroup heading="Recent Databases & Studies">
                            <CommandItem className="flex items-center gap-3 p-3">
                                <Database className="h-4 w-4 text-blue-500" />
                                <span className="font-medium">Synthetic MM Registry v2</span>
                            </CommandItem>
                            <CommandItem className="flex items-center gap-3 p-3">
                                <Target className="h-4 w-4 text-warning" />
                                <span className="font-medium">GLP-1 Weight Loss Study</span>
                            </CommandItem>
                            <CommandItem className="flex items-center gap-3 p-3">
                                <Activity className="h-4 w-4 text-purple-500" />
                                <span className="font-medium">PFS Endpoint Validation</span>
                            </CommandItem>
                        </CommandGroup>
                    </>
                )}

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
