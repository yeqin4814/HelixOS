"use client"

import * as React from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { ProtocolAgentPanel } from "@/components/features/protocol-engine/protocol-agent-panel"
import FlywheelDashboard from "@/components/features/protocol-engine/flywheel-dashboard"
import AuthoringCanvas from "@/components/features/protocol-engine/authoring-canvas"
import ResearchDiscovery from "@/components/features/protocol-engine/research-discovery"
import { VersionHistory } from "@/components/features/protocol-engine/version-history"

const TOOLS = [
    { id: "overview", label: "Overview" },
    { id: "canvas", label: "Authoring Canvas" },
    { id: "discovery", label: "Research Discovery" },
    { id: "versions", label: "Version History" },
] as const
type ToolId = (typeof TOOLS)[number]["id"]

const SUGGESTIONS = [
    "Draft a Phase III RCT protocol for an oncology therapy",
    "Design an RWE comparative-effectiveness study using claims data",
]

function ProtocolLauncher() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const toolParam = searchParams.get("tool")
    const activeTool: ToolId | null =
        TOOLS.some((t) => t.id === toolParam) ? (toolParam as ToolId) : null
    const agentActive = searchParams.get("view") === "agent"

    const navigate = React.useCallback(
        (next: { tool?: ToolId | null; view?: "agent" | null }) => {
            const params = new URLSearchParams(searchParams.toString())
            params.delete("tool")
            params.delete("view")
            if (next.tool) params.set("tool", next.tool)
            if (next.view) params.set("view", next.view)
            const qs = params.toString()
            router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        },
        [router, pathname, searchParams]
    )

    const [draft, setDraft] = React.useState("")
    const [moduleMenuOpen, setModuleMenuOpen] = React.useState(false)

    if (agentActive) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
                <button className="mb-4 text-sm text-slate-400" onClick={() => navigate({})}>← Back</button>
                <ProtocolAgentPanel initialQuery={draft} />
            </div>
        )
    }

    if (activeTool && activeTool !== "overview") {
        return (
            <div className="w-full px-4 py-6 sm:px-6">
                <button className="mb-4 text-sm text-slate-400" onClick={() => navigate({})}>← Back to launcher</button>
                {activeTool === "canvas" && <AuthoringCanvas />}
                {activeTool === "discovery" && <ResearchDiscovery />}
                {activeTool === "versions" && <VersionHistory />}
            </div>
        )
    }

    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-16 sm:px-6">
            <h1 className="text-center text-2xl font-semibold text-slate-100">What protocol should we work on?</h1>
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
                <textarea
                    className="w-full resize-none bg-transparent p-2 text-sm text-slate-100 outline-none"
                    rows={3}
                    placeholder="Describe the study to author, revise, or validate…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                />
                <div className="flex items-center justify-between pt-2">
                    <div className="relative">
                        <button className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300" onClick={() => setModuleMenuOpen((o) => !o)}>+ Module</button>
                        {moduleMenuOpen && (
                            <div className="absolute z-10 mt-1 w-48 rounded-md border border-slate-700 bg-slate-900 p-1">
                                {TOOLS.map((t) => (
                                    <button key={t.id} className="block w-full rounded px-2 py-1.5 text-left text-xs text-slate-300 hover:bg-slate-800" onClick={() => { setModuleMenuOpen(false); navigate({ tool: t.id }) }}>{t.label}</button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white disabled:opacity-50" disabled={!draft.trim()} onClick={() => navigate({ view: "agent" })}>Protocol Agent →</button>
                </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                    <button key={s} className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800" onClick={() => { setDraft(s); navigate({ view: "agent" }) }}>{s}</button>
                ))}
            </div>
            <div className="pt-4">
                <FlywheelDashboard />
            </div>
        </div>
    )
}

export default function ProtocolEnginePage() {
    return (
        <React.Suspense fallback={null}>
            <ProtocolLauncher />
        </React.Suspense>
    )
}
