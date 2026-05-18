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
    LayoutDashboard,
    ShoppingCart,
    FlaskConical,
    Search,
    ChevronRight,
    Command as CommandIcon
} from "lucide-react"
import { useRouter } from "next/navigation"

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
import { ReasoningTrace } from "../features/semantic/ReasoningTrace"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

export function HelixOmnibox() {
    const [open, setOpen] = React.useState(false)
    const [query, setQuery] = React.useState("")
    const [isLoading, setIsLoading] = React.useState(false)
    const [result, setResult] = React.useState<any>(null)
    const router = useRouter()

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
        if (value.length < 3) {
            setResult(null)
            return
        }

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

    const navigateTo = (path: string) => {
        router.push(path)
        setOpen(false)
        setQuery("")
    }

    return (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <div className="relative">
                <CommandInput
                    placeholder="Helix OS Intent: Search, Navigate, or Automate..."
                    value={query}
                    onValueChange={handleSearch}
                    className="h-14 border-none bg-transparent"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 opacity-40 pointer-events-none">
                   <CommandIcon className="h-4 w-4" />
                   <span className="text-[10px] font-bold">HELIX-CORE</span>
                </div>
            </div>
            
            <CommandList className="no-scrollbar max-h-[500px] border-t border-white/5">
                {isLoading && (
                    <div className="p-12 flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in duration-300">
                        <div className="relative">
                            <div className="absolute inset-0 blur-xl bg-primary/20 rounded-full animate-pulse" />
                            <Loader2 className="h-8 w-8 animate-spin text-primary relative z-10" />
                        </div>
                        <div className="text-center space-y-1">
                            <p className="text-sm font-bold tracking-tight">Agentic Reasoning</p>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-60">Scanning Knowledge Graph...</p>
                        </div>
                    </div>
                )}

                {!isLoading && result && (
                    <div className="m-3 p-4 rounded-lg glass-heavy border border-white/10 shadow-xl overflow-hidden">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Sparkles className="h-3.5 w-3.5 text-primary" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary/80">Helix Synthesis</span>
                            <Badge variant="outline" className="text-[9px] h-4 ml-auto bg-primary/5 border-primary/20 text-primary uppercase font-bold">
                                {result.state?.intent || 'Analysis'}
                            </Badge>
                        </div>
                        <p className="text-sm font-medium leading-relaxed mb-4 text-foreground/90">{result.text}</p>

                        {result.state?.results?.semanticActions && (
                            <div className="rounded-lg bg-black/20 p-3 border border-white/5">
                                <ReasoningTrace toolCalls={result.state.results.semanticActions} />
                            </div>
                        )}
                        
                        <div className="mt-4 pt-4 border-t border-white/5 flex justify-end">
                             <button 
                                onClick={() => navigateTo('/jarvis')}
                                className="text-[10px] font-black uppercase tracking-widest text-primary hover:opacity-80 flex items-center gap-1 transition-opacity"
                             >
                                Open Full Agent Interface <ChevronRight className="h-3 w-3" />
                             </button>
                        </div>
                    </div>
                )}

                <CommandEmpty className="p-8 text-center">
                    <div className="flex flex-col items-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center mb-2">
                            <Search className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-bold text-foreground">No matches found</p>
                        <p className="text-xs text-muted-foreground max-w-[200px]">Try searching for &apos;oncology datasets&apos;, &apos;new study&apos;, or &apos;deployment status&apos;</p>
                    </div>
                </CommandEmpty>

                <CommandGroup heading="Quick Navigation">
                    <CommandItem onSelect={() => navigateTo('/evidence-center/studies')} className="flex items-center gap-3 p-3 cursor-pointer">
                        <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <LayoutDashboard className="h-4 w-4 text-blue-500" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-tight">Evidence Center</span>
                            <span className="text-[10px] text-muted-foreground uppercase font-medium">Studies & Protocols</span>
                        </div>
                        <CommandShortcut>G E</CommandShortcut>
                    </CommandItem>
                    <CommandItem onSelect={() => navigateTo('/marketplace')} className="flex items-center gap-3 p-3 cursor-pointer">
                        <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                            <ShoppingCart className="h-4 w-4 text-emerald-500" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-tight">Marketplace</span>
                            <span className="text-[10px] text-muted-foreground uppercase font-medium">Data Assets & Vendors</span>
                        </div>
                        <CommandShortcut>G M</CommandShortcut>
                    </CommandItem>
                    <CommandItem onSelect={() => navigateTo('/lab')} className="flex items-center gap-3 p-3 cursor-pointer">
                        <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                            <FlaskConical className="h-4 w-4 text-purple-500" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-tight">Laboratory</span>
                            <span className="text-[10px] text-muted-foreground uppercase font-medium">Experimental R&D</span>
                        </div>
                        <CommandShortcut>G L</CommandShortcut>
                    </CommandItem>
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading="Agentic Actions">
                    <CommandItem onSelect={() => navigateTo('/evidence-center/studies/new')} className="flex items-center gap-3 p-3 cursor-pointer">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Plus className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm font-bold tracking-tight">Define New Cohort</span>
                        <CommandShortcut>⌘N</CommandShortcut>
                    </CommandItem>
                    <CommandItem className="flex items-center gap-3 p-3 cursor-pointer">
                        <div className="h-8 w-8 rounded-lg bg-fuchsia-500/10 flex items-center justify-center">
                            <Zap className="h-4 w-4 text-fuchsia-500" />
                        </div>
                        <span className="text-sm font-bold tracking-tight">Trigger Deep Scout Mission</span>
                        <CommandShortcut>⌘S</CommandShortcut>
                    </CommandItem>
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading="Recent Activity">
                    <CommandItem className="flex items-center gap-3 p-3 cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
                        <Database className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-medium">Synthetic MM Registry v2</span>
                    </CommandItem>
                    <CommandItem className="flex items-center gap-3 p-3 cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
                        <Target className="h-4 w-4 text-warning" />
                        <span className="text-sm font-medium">GLP-1 Weight Loss Study</span>
                    </CommandItem>
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading="System Controls">
                    <CommandItem onSelect={() => navigateTo('/settings')} className="flex items-center gap-3 p-3 cursor-pointer">
                        <Settings className="h-4 w-4" />
                        <span className="text-sm font-medium">Settings</span>
                        <CommandShortcut>⌘,</CommandShortcut>
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </CommandDialog>
    )
}
