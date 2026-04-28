import { PageHeader } from "@/components/atomic/page-header"
import { LayoutDashboard, Import, BrainCircuit } from "lucide-react"
import { Button } from "@/components/atomic/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/atomic/dropdown-menu"
import { StakeholderType, EvidenceStudy } from "@/lib/evidence-center/types"

interface StudyHeaderProps {
    stakeholderMode: StakeholderType
    study?: EvidenceStudy | null
    config: any
    pico?: any
    protocols: any[]
    onImport: (protocol: any) => void
    onOpenIntelligence?: () => void
}

export function StudyHeader({ 
    stakeholderMode, 
    study, 
    config, 
    pico, 
    protocols, 
    onImport,
    onOpenIntelligence
}: StudyHeaderProps) {
    return (
        <div className="flex items-center justify-between w-full pb-4">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">
                        {study?.title || "Active Study Design"}
                    </h2>
                </div>
                <div className="px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-[0.2em] bg-slate-100 text-slate-400 border border-slate-200">
                    ID: {study?.id || "EVD-001-A"}
                </div>
            </div>

            <div className="flex items-center gap-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 rounded-lg text-slate-400 hover:text-slate-900 font-bold uppercase tracking-widest gap-2 text-[10px] transition-all">
                            <Import className="h-3.5 w-3.5" />
                            Import Protocol
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64 bg-white border-slate-200 shadow-xl rounded-xl p-2" align="end">
                        <DropdownMenuLabel className="text-[10px] uppercase font-bold tracking-widest text-slate-400 px-3 py-2">Source Selection</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-slate-100 mx-1" />
                        {protocols.length === 0 ? (
                            <DropdownMenuItem disabled className="text-xs text-slate-400 italic px-3 py-2">
                                No protocols found
                            </DropdownMenuItem>
                        ) : (
                            protocols.map(p => (
                                <DropdownMenuItem key={p.id} onClick={() => onImport(p)} className="flex flex-col items-start gap-1 py-3 px-3 rounded-lg hover:bg-slate-50 cursor-pointer">
                                    <span className="font-bold text-[11px] uppercase tracking-tight text-slate-900">{p.title}</span>
                                    <div className="flex items-center gap-2 opacity-40">
                                        <span className="text-[8px] font-mono uppercase tracking-[0.2em]">{p.status}</span>
                                    </div>
                                </DropdownMenuItem>
                            ))
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>

                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={onOpenIntelligence}
                    className="h-8 rounded-lg bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100 font-bold uppercase tracking-widest gap-2 text-[10px] transition-all"
                >
                    <BrainCircuit className="h-3.5 w-3.5" />
                    Query Notebook
                </Button>
            </div>
        </div>
    )
}
