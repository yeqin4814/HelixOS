import { ResearchCanvas } from "@/components/features/collaboration/research-canvas"

export default function CanvasPage() {
    return (
        <div className="flex-1 overflow-auto p-8 bg-slate-50/30">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-heading font-bold tracking-tight">Collaborative Canvas</h1>
                    <p className="text-muted-foreground text-sm font-mono uppercase tracking-widest text-[10px]">Human-Agent Co-Authoring Workspace</p>
                </div>
            </div>

            <ResearchCanvas />
        </div>
    )
}
