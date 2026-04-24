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
    const description = stakeholderMode === 'regulator'
        ? "Interactive environment for specifying target-trial emulation parameters and PICO definitions aligned with ICH-E9 standards."
        : stakeholderMode === 'payer'
            ? "Design value-based evidence studies and comparative effectiveness analysis for reimbursement submission."
            : "Define clinical investigation parameters for HCP-led observational studies and retrospective analysis."

    return (
        <PageHeader
            title="Study"
            secondaryTitle="Canvas"
            description={description}
            badge={study?.title || config.objectiveTitle}
            badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
            icon={LayoutDashboard}
            className="pb-0"
            size="compact"
        >
            <div className="flex items-center gap-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="h-10 rounded-2xl bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 font-black uppercase tracking-widest gap-3 transition-all">
                            <Import className="h-4 w-4" />
                            Import Protocol
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64 bg-card/95 backdrop-blur-3xl border-border shadow-2xl rounded-2xl p-2" align="end">
                        <DropdownMenuLabel className="text-[10px] uppercase font-black tracking-widest opacity-40 px-3 py-2">Source Selection</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-border mx-1" />
                        {protocols.length === 0 ? (
                            <DropdownMenuItem disabled className="text-xs text-muted-foreground italic px-3 py-2 uppercase tracking-wide">
                                No protocols found
                            </DropdownMenuItem>
                        ) : (
                            protocols.map(p => (
                                <DropdownMenuItem key={p.id} onClick={() => onImport(p)} className="flex flex-col items-start gap-1 py-3 px-3 rounded-xl hover:bg-muted cursor-pointer">
                                    <span className="font-black text-[11px] uppercase tracking-tight text-foreground group-hover:text-primary">{p.title}</span>
                                    <div className="flex items-center gap-2 opacity-40">
                                        <span className="text-[8px] font-mono uppercase tracking-[0.2em]">{p.status}</span>
                                        <span className="text-[8px]">•</span>
                                        <span className="text-[8px] font-mono">{new Date(p.lastModified).toLocaleDateString()}</span>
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
                    className="h-10 rounded-2xl bg-indigo-500/5 border-indigo-500/20 text-indigo-600 hover:bg-indigo-500/10 font-black uppercase tracking-widest gap-3 transition-all"
                >
                    <BrainCircuit className="h-4 w-4" />
                    Research Intelligence
                </Button>

                <div className="flex items-center gap-4">
                    <div className="px-4 py-1.5 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] bg-muted/20 text-muted-foreground border border-border shadow-sm italic">
                        ID: {study?.id || "EVD-001-A"}
                    </div>
                    {(pico?.source || study?.origin) && (
                        <div className="px-4 py-1.5 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] bg-primary/5 text-primary/60 border border-primary/10 shadow-sm italic">
                            Origin: {study?.origin === 'protocol_engine' ? 'Engine' : (pico.source || 'Manual')}
                        </div>
                    )}
                </div>
            </div>
        </PageHeader>
    )
}
