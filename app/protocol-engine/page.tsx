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
    const moduleTriggerRef = React.useRef<HTMLButtonElement>(null)
    const moduleMenuRef = React.useRef<HTMLDivElement>(null)

    // Close the module menu on Escape (refocus trigger) or outside-click —
    // parity with the Quality launcher's dropdown affordances.
    React.useEffect(() => {
        if (!moduleMenuOpen) return
        function onOutsideClick(e: MouseEvent) {
            if (moduleMenuRef.current && !moduleMenuRef.current.contains(e.target as Node)) {
                setModuleMenuOpen(false)
            }
        }
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") {
                setModuleMenuOpen(false)
                moduleTriggerRef.current?.focus()
            }
        }
        document.addEventListener("mousedown", onOutsideClick)
        document.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("mousedown", onOutsideClick)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [moduleMenuOpen])

    if (agentActive) {
        return (
            <main className="mx-auto max-w-4xl px-6 py-8">
                <button
                    type="button"
                    className="mb-4 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    onClick={() => navigate({})}
                    aria-label="Back to launcher"
                >
                    ← Back
                </button>
                <ProtocolAgentPanel initialQuery={draft} />
            </main>
        )
    }

    if (activeTool && activeTool !== "overview") {
        return (
            <main className="w-full px-6 py-6">
                <button
                    type="button"
                    className="mb-4 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    onClick={() => navigate({})}
                    aria-label="Back to launcher"
                >
                    ← Back to launcher
                </button>
                {activeTool === "canvas" && <AuthoringCanvas />}
                {activeTool === "discovery" && <ResearchDiscovery />}
                {activeTool === "versions" && <VersionHistory />}
            </main>
        )
    }

    return (
        <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-16">
            <h1 className="text-center text-2xl font-semibold text-slate-800 dark:text-slate-100">What protocol should we work on?</h1>
            <section aria-label="Protocol authoring launcher" className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <label htmlFor="protocol-intent" className="sr-only">
                    Protocol engine intent — draft, revise, or validate a study protocol
                </label>
                <textarea
                    id="protocol-intent"
                    className="w-full resize-none bg-transparent p-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-indigo-500/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                    rows={3}
                    placeholder="Describe the study to author, revise, or validate…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && draft.trim()) {
                            e.preventDefault()
                            navigate({ view: "agent" })
                        }
                    }}
                />
                <div className="flex items-center justify-between pt-2">
                    <div className="relative">
                        <button
                            ref={moduleTriggerRef}
                            type="button"
                            className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500/60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            onClick={() => setModuleMenuOpen((o) => !o)}
                            aria-label="Open module menu"
                            aria-haspopup="menu"
                            aria-expanded={moduleMenuOpen}
                        >
                            + Module
                        </button>
                        {moduleMenuOpen && (
                            <div
                                ref={moduleMenuRef}
                                role="menu"
                                aria-label="Protocol modules"
                                className="absolute z-10 mt-1 w-48 rounded-md border border-slate-200 bg-white p-1 shadow-md dark:border-slate-700 dark:bg-slate-900"
                            >
                                {TOOLS.map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        role="menuitem"
                                        className="block w-full rounded px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800"
                                        onClick={() => { setModuleMenuOpen(false); navigate({ tool: t.id }) }}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
                        disabled={!draft.trim()}
                        onClick={() => navigate({ view: "agent" })}
                    >
                        Protocol Agent →
                    </button>
                </div>
            </section>
            <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                    <button
                        key={s}
                        type="button"
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-900"
                        onClick={() => { setDraft(s); navigate({ view: "agent" }) }}
                    >
                        {s}
                    </button>
                ))}
            </div>
            <div className="pt-4">
                <FlywheelDashboard />
            </div>
        </main>
    )
}

export default function ProtocolEnginePage() {
    return (
        <React.Suspense fallback={null}>
            <ProtocolLauncher />
        </React.Suspense>
    )
}
