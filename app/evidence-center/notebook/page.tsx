"use client"

import { ResearchNotebookView } from "@/components/features/evidence-center/notebook"
import { PageHeader } from "@/components/atomic/page-header"
import { BookOpen } from "lucide-react"

export default function ResearchNotebookPage() {
    // We use a global ID or a way to fetch the user's default notebook
    const notebookId = "global-research-notebook"

    return (
        <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-20 h-full overflow-hidden bg-slate-950 bg-gradient-to-b from-slate-950 to-slate-900/10">
            <div className="flex flex-col h-full space-y-6">
                <PageHeader
                    title="Evidence Center"
                    secondaryTitle="/ Research Notebook"
                    description="Autonomous agent insights and researcher notes for RWE evidence synthesis"
                    icon={BookOpen}
                    size="compact"
                />

                <div className="flex-1 min-h-0 rounded-xl border border-white/5 overflow-hidden">
                    <ResearchNotebookView notebookId={notebookId} hideHeader={true} />
                </div>
            </div>
        </div>
    )
}
