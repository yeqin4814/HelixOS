"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
    FolderTree,
    GitBranch,
    LayoutDashboard,
    Lightbulb,
    NotebookPen,
    RotateCcw,
    ShieldAlert,
    Sparkles,
    Telescope,
} from "lucide-react"
import { resolveActiveProtocol } from "@helix/protocol"
import {
    IntentLauncher,
    useLauncherRouting,
    type LauncherQuickCard,
    type LauncherTool,
} from "@/components/shared/launcher"
import { classifyProtocolEngineIntent } from "@/lib/launcher/local-classifier"
import { useRotatingPrompts } from "@/lib/launcher/use-rotating-prompts"
import { buildProtocolEnginePrompts } from "@/lib/launcher/prompt-builders"
import { ProtocolAgentPanel } from "@/components/features/protocol-engine/protocol-agent-panel"
import { ProgramFleet } from "@/components/features/protocol-engine/fleet/program-fleet"
import { PORTFOLIO } from "@/components/features/protocol-engine/fleet/mock-portfolio"
import { FocusChip } from "@/components/features/protocol-engine/focus/focus-chip"
import { useFocus } from "@/components/features/protocol-engine/focus/use-focus"
import { useQuickStart } from "@/components/features/protocol-engine/quick-start/use-quick-start"
import {
    ActiveProtocolHeader,
    NoProtocolSelected,
} from "@/components/features/protocol-engine/fleet/active-protocol-header"
import { MissionControl } from "@/components/features/protocol-engine/mission/mission-control"
import { ProtocolEditor } from "@/components/features/protocol-engine/editor/protocol-editor"
import { createMockProtocolEditorService } from "@/components/features/protocol-engine/editor/mock-editor-service"
import { EvidenceIntake } from "@/components/features/protocol-engine/evidence/evidence-intake"
import { VersionControl } from "@/components/features/protocol-engine/version-control/version-control"
import { applyApprovalActionToGate } from "@/components/features/protocol-engine/approval/approval-action-handler"

type ToolId = "fleet" | "mission" | "editor" | "evidence" | "version-control"

const TOOLS: ReadonlyArray<LauncherTool<ToolId>> = [
    {
        id: "fleet",
        title: "Program Fleet",
        subtitle: "Therapeutic areas, programs, and protocols at a glance",
        icon: FolderTree,
    },
    {
        id: "mission",
        title: "Mission Control",
        subtitle: "Selected protocol: KPIs, branches, and agent swarm",
        icon: LayoutDashboard,
    },
    {
        id: "editor",
        title: "Protocol Editor",
        subtitle: "DOM block editor with attribution and HITL gates",
        icon: NotebookPen,
    },
    {
        id: "evidence",
        title: "Evidence Intake",
        subtitle: "Perception agent: PubMed, ClinicalTrials.gov, IB upload",
        icon: Telescope,
    },
    {
        id: "version-control",
        title: "Version Control",
        subtitle: "Branches, commits, diff viewer, semantic summaries",
        icon: GitBranch,
    },
]

export function ProtocolLauncher() {
    const routing = useLauncherRouting<ToolId>(TOOLS.map((t) => t.id))
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [draft, setDraft] = React.useState("")
    const prompts = React.useMemo(() => buildProtocolEnginePrompts(), [])
    const { visiblePrompt, activePrompt } = useRotatingPrompts(prompts)

    const activeProtocolId = searchParams.get("protocol")
    const activeContext = resolveActiveProtocol(PORTFOLIO, activeProtocolId)
    const focusState = useFocus()
    const { snapshot: quickStart } = useQuickStart(focusState.focus)
    const [editorRefreshKey, setEditorRefreshKey] = React.useState(0)
    const [approvalActionError, setApprovalActionError] = React.useState<string | null>(null)

    const activeProtocolForEditor = activeContext?.protocol.id
    const editorService = React.useMemo(() => {
        if (!activeProtocolForEditor) return null
        return createMockProtocolEditorService(activeProtocolForEditor)
    }, [activeProtocolForEditor])

    // Drill into a protocol: set the active protocol + open the given tool
    // (Mission Control by default). `?protocol=` survives launcher `navigate` as
    // an unrelated param, so switching tools keeps the same protocol scoped.
    const openProtocol = React.useCallback(
        (protocolId: string, tool: ToolId = "mission") => {
            const params = new URLSearchParams(searchParams.toString())
            params.set("protocol", protocolId)
            params.set("tool", tool)
            params.delete("view")
            router.push(`${pathname}?${params.toString()}`, { scroll: false })
        },
        [searchParams, pathname, router],
    )

    const backToFleet = React.useCallback(() => {
        const params = new URLSearchParams(searchParams.toString())
        params.set("tool", "fleet")
        params.delete("protocol")
        params.delete("view")
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }, [searchParams, pathname, router])

    // Map quick-start snapshot items → launcher cards, wiring each typed action
    // to a concrete navigation/agent call (the shell stays presentational).
    const navigate = routing.navigate
    const quickCards: LauncherQuickCard[] = React.useMemo(() => {
        if (!quickStart) return []
        const startIntent = (prompt: string) => {
            setDraft(prompt)
            navigate({ agent: true })
        }
        return [
            {
                id: "resume",
                title: "Resume",
                subtitle: "Pick up where you left off",
                icon: RotateCcw,
                accent: "text-indigo-500",
                emptyLabel: "No recent protocols.",
                items: quickStart.resume.map((it) => ({
                    id: it.id,
                    label: it.label,
                    meta: it.meta,
                    onClick: () => {
                        if (it.action.kind === "resume-protocol") {
                            openProtocol(it.action.protocolId)
                        }
                    },
                })),
            },
            {
                id: "priorities",
                title: "Priorities for today",
                subtitle: "Time-sensitive, high-priority items",
                icon: ShieldAlert,
                accent: "text-amber-500",
                emptyLabel: "No open gates — you're clear.",
                items: quickStart.priorities.map((it) => ({
                    id: it.id,
                    label: it.label,
                    meta: it.meta,
                    onClick: () => {
                        if (it.action.kind === "open-gate") {
                            openProtocol(it.action.protocolId, "editor")
                        }
                    },
                })),
            },
            {
                id: "suggested",
                title: "Suggested",
                subtitle: "Ideas and next actions",
                icon: Lightbulb,
                accent: "text-emerald-500",
                emptyLabel: "No suggestions right now.",
                items: quickStart.suggested.map((it) => ({
                    id: it.id,
                    label: it.label,
                    meta: it.meta,
                    onClick: () => {
                        if (it.action.kind === "suggested-intent") {
                            startIntent(it.action.prompt)
                        }
                    },
                })),
            },
        ]
    }, [quickStart, openProtocol, navigate])

    const intentSuggestion = React.useMemo(() => {
        const trimmed = draft.trim()
        if (trimmed.length < 3) return null
        return classifyProtocolEngineIntent(trimmed)
    }, [draft])

    const suggestedTool = React.useMemo(() => {
        if (!intentSuggestion) return null
        return TOOLS.find((tool) => tool.id === intentSuggestion.tool) ?? null
    }, [intentSuggestion])

    return (
        <IntentLauncher<ToolId>
            ariaLabel="Protocol authoring launcher"
            heading="What should we work on across the program?"
            placeholder="Describe the study to author, revise, or validate…"
            intentInputId="protocol-intent"
            tools={TOOLS}
            routing={routing}
            intentValue={draft}
            onIntentChange={setDraft}
            onSubmitIntent={() => routing.navigate({ agent: true })}
            suggestedTool={suggestedTool}
            suggestionRationale={intentSuggestion?.rationale}
            rotatingGhostText={visiblePrompt}
            actionChips={[
                {
                    id: "protocol-agent",
                    label: "Protocol Agent",
                    icon: Sparkles,
                    active: routing.agentActive,
                    ariaLabel: "Protocol Agent",
                    onClick: () =>
                        routing.navigate(
                            routing.agentActive ? {} : { agent: true },
                        ),
                },
            ]}
            renderAgentPanel={() => (
                <ProtocolAgentPanel
                    initialQuery={draft}
                    onApprovalAction={async (event) => {
                        if (!editorService) return

                        try {
                            const snapshot = await editorService.load()
                            const applied = await applyApprovalActionToGate({
                                event,
                                openGateId: snapshot.openGate?.id,
                                decideGate: (decision) => editorService.decideGate(decision),
                            })

                            if (applied) {
                                setApprovalActionError(null)
                                setEditorRefreshKey((k) => k + 1)
                            } else {
                                setApprovalActionError(
                                    "This action is not wired to deterministic gate operations yet.",
                                )
                            }
                        } catch {
                            setApprovalActionError(
                                "Approval action failed. Please retry.",
                            )
                        }
                    }}
                />
            )}
            quickCards={quickCards}
            launcherAccessory={
                <FocusChip
                    focus={focusState.focus}
                    onToggleTherapeuticArea={focusState.toggleTherapeuticArea}
                    onToggleProgram={focusState.toggleProgram}
                    onClear={focusState.clear}
                />
            }
            renderToolBody={(tool) => {
                if (tool.id === "fleet") {
                    return (
                        <ProgramFleet
                            onOpenProtocol={openProtocol}
                            focus={focusState.focus}
                        />
                    )
                }
                if (!activeContext) {
                    return <NoProtocolSelected onOpenFleet={backToFleet} />
                }
                const protocolId = activeContext.protocol.id
                let body: React.ReactNode
                switch (tool.id) {
                    case "editor":
                        body = (
                            <ProtocolEditor
                                protocolId={protocolId}
                                service={editorService ?? undefined}
                                refreshKey={editorRefreshKey}
                            />
                        )
                        break
                    case "evidence":
                        body = <EvidenceIntake protocolId={protocolId} />
                        break
                    case "version-control":
                        body = <VersionControl protocolId={protocolId} />
                        break
                    case "mission":
                    default:
                        body = <MissionControl protocolId={protocolId} />
                        break
                }
                return (
                    <div className="flex flex-col gap-3">
                        {approvalActionError && (
                            <div
                                role="alert"
                                className="rounded-md border border-rose-500/30 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                            >
                                {approvalActionError}
                            </div>
                        )}
                        <ActiveProtocolHeader
                            context={activeContext}
                            onBack={backToFleet}
                        />
                        {body}
                    </div>
                )
            }}
        />
    )
}

export default function ProtocolEnginePage() {
    return (
        <React.Suspense fallback={null}>
            <ProtocolLauncher />
        </React.Suspense>
    )
}
