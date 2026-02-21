"use client"

import { PlayCircle, RotateCcw, DatabaseZap, Clock, ArrowRight } from "lucide-react"

export function AutomatedPlaybooks() {
    return (
        <div className="h-full flex flex-col pt-2">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-heading font-black tracking-tight text-slate-900 flex items-center gap-2">
                    <PlayCircle className="h-5 w-5 text-emerald-500" />
                    Self-Healing Playbooks
                </h2>
                <p className="text-sm text-slate-500 font-medium">One-click automation routines for common incident recovery.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 overflow-y-auto">
                <PlaybookCard
                    title="Restart Failed Job"
                    description="Kills the zombie process, clears the local cache, and triggers a fresh run of the Airflow DAG."
                    icon={RotateCcw}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                    border="border-indigo-100"
                />
                <PlaybookCard
                    title="Rerun CDC Stream"
                    description="Resets the Kafka consumer offset to the last known good checkpoint and initiates replay."
                    icon={DatabaseZap}
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                    border="border-emerald-100"
                />
                <PlaybookCard
                    title="Force Materialize View"
                    description="Bypasses standard scheduling and immediately runs a full REFRESH MATERIALIZED VIEW."
                    icon={Clock}
                    color="text-amber-600"
                    bg="bg-amber-50"
                    border="border-amber-100"
                />
            </div>
        </div>
    )
}

function PlaybookCard({ title, description, icon: Icon, color, bg, border }: any) {
    return (
        <div className={`flex flex-col rounded-xl border ${border} bg-white shadow-sm hover:shadow-md transition-all p-5 group cursor-pointer`}>
            <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center mb-4`}>
                <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-6 flex-1">{description}</p>

            <button className={`mt-auto flex items-center justify-between w-full py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider ${bg} ${color} group-hover:bg-slate-900 group-hover:text-white transition-colors`}>
                Execute Playbook
                <ArrowRight className="h-3.5 w-3.5" />
            </button>
        </div>
    )
}
