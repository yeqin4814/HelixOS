"use client"

import * as React from "react"
import {
    AlertTriangle,
    Bot,
    Check,
    GitBranch,
    Pencil,
    ShieldCheck,
    Sparkles,
    Terminal,
    User,
} from "lucide-react"
import type {
    AgentActivityEntry,
    AgentId,
    AttributionSignature,
    HitlGate,
    ProtocolBlock,
} from "@helix/protocol"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/atomic/popover"
import { useProtocolEditor } from "./use-protocol-editor"
import type { ProtocolEditorService } from "./editor-service"

const AGENT_LABELS: Record<AgentId, string> = {
    "perception-agent": "Perception Agent",
    "authoring-agent": "Authoring Agent",
    "statistician-agent": "Statistician Agent",
    "compliance-agent": "Compliance Agent",
    human: "Human",
}

const AGENT_ACCENT: Record<AgentId, string> = {
    "perception-agent": "text-sky-600 dark:text-sky-300",
    "authoring-agent": "text-indigo-600 dark:text-indigo-300",
    "statistician-agent": "text-emerald-600 dark:text-emerald-300",
    "compliance-agent": "text-amber-600 dark:text-amber-300",
    human: "text-slate-600 dark:text-slate-300",
}

function formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    })
}

/* -------------------------------------------------------------------------- */
/* Attribution signature popover (FR-4.1)                                     */
/* -------------------------------------------------------------------------- */

function AttributionBadge({ attribution }: { attribution: AttributionSignature }) {
    const isHuman = attribution.agentId === "human"
    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors",
                        "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800",
                    )}
                    aria-label={`Attribution: ${AGENT_LABELS[attribution.agentId]}`}
                >
                    {isHuman ? (
                        <User className="h-3 w-3" aria-hidden="true" />
                    ) : (
                        <Bot className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span className={AGENT_ACCENT[attribution.agentId]}>
                        {AGENT_LABELS[attribution.agentId]}
                    </span>
                </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72">
                <div className="space-y-2 text-xs">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                        Attribution signature
                    </p>
                    <dl className="grid grid-cols-[88px_1fr] gap-x-2 gap-y-1 text-slate-500 dark:text-slate-400">
                        <dt className="font-medium">Agent ID</dt>
                        <dd className={AGENT_ACCENT[attribution.agentId]}>
                            {attribution.agentId}
                        </dd>
                        <dt className="font-medium">Model</dt>
                        <dd>{attribution.modelEngine}</dd>
                        <dt className="font-medium">Citation</dt>
                        <dd>{attribution.sourceCitation ?? "— (human edit)"}</dd>
                        <dt className="font-medium">Timestamp</dt>
                        <dd>{new Date(attribution.timestamp).toLocaleString()}</dd>
                    </dl>
                    <p className="border-t border-slate-100 pt-2 text-[10px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
                        Immutable provenance — retained on PDF export for audit
                        traceability.
                    </p>
                </div>
            </PopoverContent>
        </Popover>
    )
}

/* -------------------------------------------------------------------------- */
/* Block view + inline override                                               */
/* -------------------------------------------------------------------------- */

function BlockView({
    block,
    onOverride,
    disabled,
}: {
    block: ProtocolBlock
    onOverride: (text: string) => void
    disabled: boolean
}) {
    const [editing, setEditing] = React.useState(false)
    const [draft, setDraft] = React.useState(block.text)

    React.useEffect(() => {
        setDraft(block.text)
    }, [block.text])

    const isHeading = block.kind === "section-heading"

    return (
        <div className="group rounded-lg border border-transparent p-2 transition-colors hover:border-slate-200 hover:bg-slate-50/60 dark:hover:border-slate-700 dark:hover:bg-slate-800/40">
            <div className="mb-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <Badge
                        variant="outline"
                        className="text-[9px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500"
                    >
                        {block.kind}
                    </Badge>
                    {block.humanEdited && (
                        <span className="text-[9px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                            edited
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <AttributionBadge attribution={block.attribution} />
                    {!editing && (
                        <button
                            type="button"
                            onClick={() => setEditing(true)}
                            className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                            aria-label="Override this block"
                        >
                            <Pencil className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {editing ? (
                <div className="space-y-2">
                    <textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        rows={isHeading ? 2 : 4}
                        className="w-full resize-none rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        aria-label="Block content override"
                    />
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            disabled={disabled || draft.trim().length === 0}
                            onClick={() => {
                                onOverride(draft.trim())
                                setEditing(false)
                            }}
                        >
                            Save override
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                                setDraft(block.text)
                                setEditing(false)
                            }}
                        >
                            Cancel
                        </Button>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            Saving injects this edit into agent memory.
                        </span>
                    </div>
                </div>
            ) : isHeading ? (
                <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {block.text}
                </h3>
            ) : (
                <p
                    className={cn(
                        "text-sm leading-relaxed text-slate-700 dark:text-slate-300",
                        block.kind === "bullet" && "pl-4",
                    )}
                >
                    {block.text}
                </p>
            )}
        </div>
    )
}

/* -------------------------------------------------------------------------- */
/* Agent activity terminal (FR-1.4)                                           */
/* -------------------------------------------------------------------------- */

const ACTIVITY_GLYPH: Record<AgentActivityEntry["kind"], string> = {
    reasoning: "•",
    "tool-call": "›",
    "api-response": "↵",
    gate: "⏸",
    error: "✕",
}

function AgentTerminal({
    activity,
    agentMemory,
}: {
    activity: AgentActivityEntry[]
    agentMemory: string[]
}) {
    return (
        <div className="flex h-full flex-col rounded-xl border border-slate-200/80 bg-slate-950 text-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                    Agent activity
                </span>
            </div>
            <ScrollArea className="flex-1">
                <ul className="space-y-2 p-3 font-mono text-[11px] leading-relaxed">
                    {activity.map((entry) => (
                        <li key={entry.id} className="flex gap-2">
                            <span className="select-none text-slate-500">
                                {ACTIVITY_GLYPH[entry.kind]}
                            </span>
                            <div className="min-w-0">
                                <p className="flex flex-wrap items-baseline gap-x-2">
                                    <span className={cn("font-semibold", AGENT_ACCENT[entry.agentId])}>
                                        {AGENT_LABELS[entry.agentId]}
                                    </span>
                                    <span className="text-slate-500">
                                        {formatTime(entry.timestamp)}
                                    </span>
                                </p>
                                <p className="text-slate-200">{entry.label}</p>
                                {entry.detail && (
                                    <p className="text-slate-400">{entry.detail}</p>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </ScrollArea>
            {agentMemory.length > 0 && (
                <div className="border-t border-white/10 p-3">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
                        Short-term memory ({agentMemory.length})
                    </p>
                    <ul className="space-y-1 font-mono text-[10px] text-slate-300">
                        {agentMemory.map((m, i) => (
                            <li key={`${i}-${m}`} className="truncate">
                                {m}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}

/* -------------------------------------------------------------------------- */
/* HITL gate panel (FR-2)                                                     */
/* -------------------------------------------------------------------------- */

function HitlGatePanel({
    gate,
    disabled,
    onApprove,
    onRegenerate,
    onOverride,
}: {
    gate: HitlGate
    disabled: boolean
    onApprove: () => void
    onRegenerate: (prompt: string) => void
    onOverride: (text: string) => void
}) {
    const [mode, setMode] = React.useState<"idle" | "regenerate" | "override">("idle")
    const [text, setText] = React.useState("")

    return (
        <div className="rounded-xl border border-amber-300/70 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
            <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                    Pipeline paused · {gate.title}
                </p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-200/80">
                {gate.summary}
            </p>

            {mode === "idle" && (
                <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" disabled={disabled} onClick={onApprove}>
                        <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Approve draft
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        disabled={disabled}
                        onClick={() => {
                            setText("")
                            setMode("regenerate")
                        }}
                    >
                        <Sparkles className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Regenerate with tweaks
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        disabled={disabled}
                        onClick={() => {
                            setText("")
                            setMode("override")
                        }}
                    >
                        <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Manually override
                    </Button>
                </div>
            )}

            {mode !== "idle" && (
                <div className="mt-3 space-y-2">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={3}
                        placeholder={
                            mode === "regenerate"
                                ? "Prompt tweak — e.g. assume 15% dropout and re-run power analysis"
                                : "Replacement content for the gated block"
                        }
                        className="w-full resize-none rounded-md border border-amber-300 bg-white p-2 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 dark:border-amber-500/40 dark:bg-slate-900 dark:text-slate-100"
                        aria-label={mode === "regenerate" ? "Prompt tweak" : "Override content"}
                    />
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            disabled={disabled || text.trim().length === 0}
                            onClick={() => {
                                if (mode === "regenerate") onRegenerate(text.trim())
                                else onOverride(text.trim())
                                setMode("idle")
                            }}
                        >
                            {mode === "regenerate" ? "Regenerate" : "Apply override"}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setMode("idle")}>
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}

/* -------------------------------------------------------------------------- */
/* Protocol Editor surface                                                    */
/* -------------------------------------------------------------------------- */

export function ProtocolEditor({
    protocolId,
    service,
    refreshKey,
}: {
    protocolId?: string
    service?: ProtocolEditorService
    refreshKey?: number
}) {
    const { snapshot, isLoading, isBusy, overrideBlock, decideGate } =
        useProtocolEditor(protocolId, service, refreshKey)

    if (isLoading || !snapshot) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-slate-400">
                Loading protocol workspace…
            </div>
        )
    }

    const { document, activity, openGate, agentMemory } = snapshot

    return (
        <div className="grid w-full gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
            {/* Document + gate */}
            <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            {document.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            JSON-DOM · every block carries an immutable attribution signature
                        </p>
                    </div>
                    <Badge
                        variant="outline"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                    >
                        <GitBranch className="h-3 w-3" aria-hidden="true" />
                        {document.branch}
                    </Badge>
                </div>

                {openGate && (
                    <HitlGatePanel
                        gate={openGate}
                        disabled={isBusy}
                        onApprove={() =>
                            decideGate({ gateId: openGate.id, kind: "approve" })
                        }
                        onRegenerate={(prompt) =>
                            decideGate({
                                gateId: openGate.id,
                                kind: "regenerate",
                                payload: prompt,
                            })
                        }
                        onOverride={(text) =>
                            decideGate({
                                gateId: openGate.id,
                                kind: "override",
                                payload: text,
                            })
                        }
                    />
                )}

                <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                    <div className="space-y-1">
                        {document.blocks.map((block) => (
                            <BlockView
                                key={block.id}
                                block={block}
                                disabled={isBusy}
                                onOverride={(text) => overrideBlock(block.id, text)}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Agent terminal */}
            <div className="h-[600px] min-w-0 xl:sticky xl:top-4">
                <AgentTerminal activity={activity} agentMemory={agentMemory} />
            </div>
        </div>
    )
}

export default ProtocolEditor
