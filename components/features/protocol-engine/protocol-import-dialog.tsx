"use client"

import { useState, useEffect } from "react"
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter
} from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { BrainCircuit, Loader2, Sparkles, Database, Check, ArrowRight } from "lucide-react"
import { listAvailableNotebooks, createProtocolFromNotebook } from "@/lib/actions/protocol-notebook-integration"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { cn } from "@/lib/utils"

interface ProtocolImportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function ProtocolImportDialog({ open, onOpenChange }: ProtocolImportDialogProps) {
    const [notebooks, setNotebooks] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isImporting, setIsImporting] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const { updateProtocol, setActiveProtocol, addAuditLog } = useProtocolStore()

    useEffect(() => {
        if (open) {
            fetchNotebooks()
        }
    }, [open])

    const fetchNotebooks = async () => {
        setIsLoading(true)
        try {
            const result = await listAvailableNotebooks()
            if (result.success) {
                setNotebooks(result.data || [])
            }
        } catch (error) {
            console.error("Failed to fetch notebooks:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleImport = async () => {
        if (!selectedId) return
        setIsImporting(true)
        
        const selectedNotebook = notebooks.find(n => n.id === selectedId)
        
        try {
            const result = await createProtocolFromNotebook(selectedId, selectedNotebook?.name || "Imported Protocol")
            if (result.success && result.data) {
                // Initialize the protocol state with imported data
                const newProtocol = {
                    ...result.data,
                    id: crypto.randomUUID(),
                    lastModified: new Date().toISOString(),
                    auditLogs: [{
                        timestamp: new Date().toISOString(),
                        message: `Protocol synthesized from notebook: ${selectedNotebook?.name}`,
                        type: 'info' as const
                    }],
                    versions: [],
                    methodsLog: [],
                    qualityScore: 0,
                    refinementCount: 0,
                    studyType: 'interventional' as const,
                    methodology: 'RCT' as const,
                    irbReviewLevel: 'expedited' as const
                }
                
                // @ts-ignore - simplified for now
                setActiveProtocol(newProtocol)
                onOpenChange(false)
                addAuditLog({ message: `Successfully ingested synthesis from "${selectedNotebook?.name}". Commencing planning node.`, type: 'allow' })
            } else {
                alert(result.error || "Failed to import. Make sure you have synthesized wiki sections in the notebook.")
            }
        } catch (error) {
            console.error("Import failed:", error)
        } finally {
            setIsImporting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-[#0D0E15] border-white/5 p-0 overflow-hidden rounded-[2rem] shadow-2xl">
                <div className="p-8 border-b border-white/5 bg-white/[0.02]">
                    <DialogHeader>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-premium">
                                <BrainCircuit className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex flex-col">
                                <DialogTitle className="text-2xl font-black text-white uppercase tracking-tight">Intelligence Ingestion</DialogTitle>
                                <DialogDescription className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
                                    Select a research notebook to synthesize into a structured protocol framework.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                </div>

                <div className="p-8">
                    <ScrollArea className="h-[350px] pr-4">
                        {isLoading ? (
                            <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-500">
                                <Loader2 className="h-10 w-10 animate-spin opacity-20" />
                                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Mapping Vaults...</span>
                            </div>
                        ) : notebooks.length > 0 ? (
                            <div className="grid gap-4">
                                {notebooks.map((nb) => (
                                    <button
                                        key={nb.id}
                                        onClick={() => setSelectedId(nb.id)}
                                        className={cn(
                                            "flex items-center justify-between p-6 rounded-[1.5rem] border transition-all duration-300 text-left group",
                                            selectedId === nb.id 
                                                ? "bg-primary/10 border-primary/40 shadow-glow shadow-primary/5" 
                                                : "bg-white/[0.02] border-white/5 hover:bg-white/[0.05] hover:border-white/10"
                                        )}
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className={cn(
                                                "h-12 w-12 rounded-2xl flex items-center justify-center border transition-all",
                                                selectedId === nb.id ? "bg-primary/20 border-primary/30" : "bg-white/5 border-white/5 group-hover:border-white/20"
                                            )}>
                                                <Database className={cn("h-5 w-5", selectedId === nb.id ? "text-primary" : "text-slate-500")} />
                                            </div>
                                            <div>
                                                <h4 className="font-black text-white uppercase tracking-tight text-sm">{nb.name}</h4>
                                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                                                    {nb.findings_count || 0} Findings • Last synthesized {new Date(nb.updated_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        {selectedId === nb.id && (
                                            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shadow-premium animate-in zoom-in-50 duration-300">
                                                <Check className="h-4 w-4 text-white" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center gap-6 text-center py-20">
                                <Database className="h-12 w-12 text-slate-800" />
                                <div className="space-y-2">
                                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">No Research Notebooks Detected</p>
                                    <p className="text-[10px] text-slate-600 font-bold uppercase tracking-wide leading-relaxed max-w-[240px] mx-auto">
                                        Commence research in the Discovery Node to populate your institutional vertex.
                                    </p>
                                </div>
                            </div>
                        )}
                    </ScrollArea>
                </div>

                <DialogFooter className="p-8 border-t border-white/5 bg-white/[0.01]">
                    <Button 
                        variant="ghost" 
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl h-14 px-8 font-black uppercase tracking-[0.2em] text-[10px] text-slate-500 hover:text-white"
                    >
                        Cancel
                    </Button>
                    <Button
                        disabled={!selectedId || isImporting}
                        onClick={handleImport}
                        className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 px-10 shadow-premium shadow-primary/20 font-black uppercase tracking-[0.2em] text-[10px] gap-3 active:scale-95 transition-all"
                    >
                        {isImporting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Synthesizing…
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4" />
                                Commencing Ingestion
                                <ArrowRight className="h-4 w-4 ml-1" />
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
