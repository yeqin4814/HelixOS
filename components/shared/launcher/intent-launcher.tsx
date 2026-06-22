"use client"

import * as React from "react"
import { ArrowRight, Loader2, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { buildSuggestionChipLabel } from "@/lib/launcher/suggestion-label"
import type { LauncherRouting } from "./use-launcher-routing"

/**
 * Pure presentational shell for the intent launcher pattern.
 *
 * Owns: intent text input, the `+ Module` dropdown, action chips, the send
 * button, context stat pills, layout/reveal, and the progressive tool panel.
 *
 * Does NOT own conversation or streaming state — the agent surface is injected
 * via `renderAgentPanel` and each module keeps its own conversation logic.
 * See .planning/phases/LAUNCHER-INTERFACE-CONTRACT.md (LOCKED).
 */

export interface LauncherTool<ToolId extends string = string> {
    id: ToolId
    title: string
    subtitle: string
    icon: React.ComponentType<{ className?: string }>
}

export interface LauncherStatPill {
    id: string
    label: string
    /** Pre-formatted by the caller (padding / % / “—”). */
    value: string
    /** Tailwind text-color class for the value, e.g. "text-amber-500". */
    valueClassName?: string
    title?: string
}

export interface LauncherActionChip {
    id: string
    label: string
    icon: React.ComponentType<{ className?: string }>
    /** Omit ⇒ rendered disabled ("coming soon"). */
    onClick?: () => void
    disabled?: boolean
    /** Pressed/active styling (e.g. the agent chip while its panel is open). */
    active?: boolean
    title?: string
    ariaLabel?: string
}

export interface LauncherQuickCardItem {
    id: string
    label: string
    /** Right-aligned secondary text, e.g. "2h ago", "Due today". */
    meta?: string
    onClick: () => void
}

/**
 * A launcher-mode quick-start card (e.g. Resume / Priorities / Suggested).
 * Rendered only in launcher mode and hidden while the agent panel is open.
 */
export interface LauncherQuickCard {
    id: string
    title: string
    subtitle?: string
    icon: React.ComponentType<{ className?: string }>
    /** Tailwind text-color class for the icon, e.g. "text-amber-500". */
    accent?: string
    items: ReadonlyArray<LauncherQuickCardItem>
    /** Shown when `items` is empty. */
    emptyLabel?: string
}

export interface IntentLauncherProps<ToolId extends string = string> {
    // identity / copy
    ariaLabel: string
    heading: string
    placeholder: string
    intentInputId: string

    // module dropdown
    tools: ReadonlyArray<LauncherTool<ToolId>>
    renderToolBody: (tool: LauncherTool<ToolId>) => React.ReactNode

    // routing (from useLauncherRouting)
    routing: LauncherRouting<ToolId>

    // intent submission
    intentValue: string
    onIntentChange: (value: string) => void
    onSubmitIntent: (draft: string) => void
    isBusy?: boolean

    // chips & suggestions
    actionChips: ReadonlyArray<LauncherActionChip>
    suggestedTool?: LauncherTool<ToolId> | null
    suggestionRationale?: string

    // agent surface (slot; module owns conversation/stream)
    renderAgentPanel?: () => React.ReactNode

    // context pills (launcher mode only)
    statPills?: ReadonlyArray<LauncherStatPill>

    // quick-start cards (launcher mode only; e.g. Resume / Priorities / Suggested)
    quickCards?: ReadonlyArray<LauncherQuickCard>

    /**
     * Optional element rendered in launcher mode between the input card and the
     * quick-start cards (hidden when the agent panel is open). Used for hero
     * controls like a focus selector. The shell does not interpret it.
     */
    launcherAccessory?: React.ReactNode

    // optional outer wrapper (persona guard, V2 shell, etc.)
    renderShell?: (children: React.ReactNode) => React.ReactNode

    /** Layout knob: launcher-mode min-height. Defaults to "72vh". */
    launcherMinVh?: "60vh" | "72vh"

    /**
     * Animated ghost text rendered as an overlay inside the textarea when
     * the input is empty. Pass the `visiblePrompt` from `useRotatingPrompts`.
     */
    rotatingGhostText?: string
}

const identity = (children: React.ReactNode) => children

export function IntentLauncher<ToolId extends string>({
    ariaLabel,
    heading,
    placeholder,
    intentInputId,
    tools,
    renderToolBody,
    routing,
    intentValue,
    onIntentChange,
    onSubmitIntent,
    isBusy = false,
    actionChips,
    suggestedTool,
    suggestionRationale,
    renderAgentPanel,
    statPills,
    quickCards,
    launcherAccessory,
    renderShell = identity,
    launcherMinVh = "72vh",
    rotatingGhostText,
}: IntentLauncherProps<ToolId>): React.JSX.Element {
    const { activeTool, agentActive, launcherMode, isWorkspaceActive, navigate } =
        routing

    const [moduleMenuOpen, setModuleMenuOpen] = React.useState(false)
    const intentRef = React.useRef<HTMLTextAreaElement | null>(null)
    const menuRef = React.useRef<HTMLDivElement | null>(null)
    const moduleTriggerRef = React.useRef<HTMLButtonElement | null>(null)

    const selectedTool =
        tools.find((tool) => tool.id === activeTool) ?? tools[0]
    const suggestedToolLabel = React.useMemo(
        () =>
            suggestedTool
                ? buildSuggestionChipLabel(
                      suggestedTool.title,
                      suggestionRationale,
                  )
                : null,
        [suggestedTool, suggestionRationale],
    )

    const submit = React.useCallback(() => {
        if (isBusy || intentValue.trim().length === 0) {
            intentRef.current?.focus()
            return
        }
        onSubmitIntent(intentValue)
    }, [isBusy, intentValue, onSubmitIntent])

    // Close dropdown on outside click or Escape (refocus trigger).
    React.useEffect(() => {
        if (!moduleMenuOpen) return
        function onOutsideClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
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

    const content = (
        <div className="w-full">
            <section
                className={cn(
                    "mx-auto flex w-full max-w-6xl flex-col px-4 transition-all duration-500 motion-reduce:transition-none",
                    launcherMode
                        ? cn(
                              "justify-center",
                              launcherMinVh === "60vh"
                                  ? "min-h-[60vh]"
                                  : "min-h-[72vh]",
                          )
                        : "min-h-0 justify-start pt-6",
                )}
                aria-label={ariaLabel}
            >
                {launcherMode && (
                    <h2 className="mb-5 text-center text-[22px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                        {heading}
                    </h2>
                )}

                <div className="w-full rounded-2xl border border-slate-200/80 bg-white dark:border-slate-700 dark:bg-slate-900">
                    <div className="relative px-4 pt-3">
                        {/* Animated ghost prompt — shown when textarea is empty */}
                        {rotatingGhostText !== undefined && intentValue.length === 0 && (
                            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-3 text-[15px] leading-relaxed text-slate-400 dark:text-slate-500">
                                <span>{rotatingGhostText}</span>
                                <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-slate-400 align-top dark:bg-slate-500" />
                            </div>
                        )}
                        <label htmlFor={intentInputId} className="sr-only">
                            {placeholder}
                        </label>
                        <textarea
                            ref={intentRef}
                            id={intentInputId}
                            spellCheck={false}
                            placeholder={rotatingGhostText !== undefined ? "" : placeholder}
                            rows={3}
                            value={intentValue}
                            onChange={(e) => onIntentChange(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault()
                                    submit()
                                }
                            }}
                            className="w-full resize-none rounded-md border-0 bg-transparent text-[15px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-blue-500/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                    </div>

                    <div className="flex items-center gap-2 px-3 pb-3 pt-1">
                        {/* + Module dropdown */}
                        <div className="relative shrink-0" ref={menuRef}>
                            <button
                                ref={moduleTriggerRef}
                                type="button"
                                onClick={() => setModuleMenuOpen((o) => !o)}
                                aria-label="Open module menu"
                                aria-haspopup="menu"
                                aria-expanded={moduleMenuOpen}
                                className={cn(
                                    "flex h-11 w-11 items-center justify-center rounded-full transition-colors md:h-8 md:w-8",
                                    moduleMenuOpen
                                        ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700",
                                )}
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>

                            {moduleMenuOpen && (
                                <div
                                    role="menu"
                                    aria-label="Modules"
                                    className="absolute top-full left-0 mt-2 w-60 overflow-hidden rounded-2xl bg-white shadow-[0_4px_24px_rgba(15,23,42,0.08)] animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none z-50 dark:bg-slate-900 dark:border dark:border-slate-700 dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)]"
                                >
                                    {tools.map((tool) => {
                                        const isActive = tool.id === activeTool
                                        const Icon = tool.icon
                                        return (
                                            <button
                                                key={tool.id}
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    navigate({ tool: tool.id })
                                                    setModuleMenuOpen(false)
                                                }}
                                                className={cn(
                                                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800",
                                                    isActive &&
                                                        "bg-blue-50 dark:bg-blue-500/10",
                                                )}
                                            >
                                                <div
                                                    className={cn(
                                                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                                                        isActive
                                                            ? "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300"
                                                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
                                                    )}
                                                >
                                                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p
                                                        className={cn(
                                                            "text-[12px] font-semibold leading-tight",
                                                            isActive
                                                                ? "text-blue-700 dark:text-blue-300"
                                                                : "text-slate-700 dark:text-slate-200",
                                                        )}
                                                    >
                                                        {tool.title}
                                                    </p>
                                                    <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                                                        {tool.subtitle}
                                                    </p>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Action chips */}
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                            {actionChips.map((chip) => {
                                const Icon = chip.icon
                                const isDisabled = chip.disabled ?? !chip.onClick
                                return (
                                    <button
                                        key={chip.id}
                                        type="button"
                                        disabled={isDisabled}
                                        aria-disabled={isDisabled || undefined}
                                        aria-pressed={chip.active || undefined}
                                        title={
                                            chip.title ??
                                            (isDisabled ? "Coming soon" : undefined)
                                        }
                                        aria-label={chip.ariaLabel ?? chip.label}
                                        onClick={() => {
                                            chip.onClick?.()
                                            setModuleMenuOpen(false)
                                        }}
                                        className={cn(
                                            "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] transition-colors",
                                            isDisabled
                                                ? "cursor-not-allowed bg-slate-100 font-medium text-slate-400 opacity-60 dark:bg-slate-800 dark:text-slate-500"
                                                : chip.active
                                                  ? "bg-blue-100 font-semibold text-blue-700 dark:bg-blue-500/25 dark:text-blue-200"
                                                  : "bg-blue-50 font-semibold text-blue-600 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25",
                                        )}
                                    >
                                        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                                        {chip.label}
                                    </button>
                                )
                            })}
                            {suggestedTool && suggestedToolLabel && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigate({ tool: suggestedTool.id })
                                        setModuleMenuOpen(false)
                                    }}
                                    className="inline-flex h-7 items-center gap-1 rounded-full bg-emerald-50 px-2.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                                    aria-label={`Open suggested tool ${suggestedTool.title}`}
                                    title={suggestionRationale ?? undefined}
                                >
                                    <suggestedTool.icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    {suggestedToolLabel}
                                </button>
                            )}
                        </div>

                        {/* Send button */}
                        <button
                            type="button"
                            onClick={submit}
                            disabled={isBusy || intentValue.trim().length === 0}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 md:h-8 md:w-8 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                            aria-label="Send"
                        >
                            {isBusy ? (
                                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                            ) : (
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {agentActive && renderAgentPanel && (
                    <div className="mt-3 w-full">{renderAgentPanel()}</div>
                )}

                {launcherMode && !agentActive && launcherAccessory && (
                    <div className="mt-4 flex w-full justify-center">
                        {launcherAccessory}
                    </div>
                )}

                {launcherMode &&
                    !agentActive &&
                    quickCards &&
                    quickCards.length > 0 && (
                        <div className="mt-5 grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {quickCards.map((card) => {
                                const Icon = card.icon
                                return (
                                    <div
                                        key={card.id}
                                        className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-3 text-left dark:border-slate-700 dark:bg-slate-900"
                                    >
                                        <div className="mb-2 flex items-center gap-2">
                                            <Icon
                                                className={cn(
                                                    "h-4 w-4 shrink-0",
                                                    card.accent ?? "text-slate-400",
                                                )}
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                                                    {card.title}
                                                </p>
                                                {card.subtitle && (
                                                    <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                                                        {card.subtitle}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {card.items.length > 0 ? (
                                            <ul className="flex flex-col gap-1">
                                                {card.items.map((item) => (
                                                    <li key={item.id}>
                                                        <button
                                                            type="button"
                                                            onClick={item.onClick}
                                                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
                                                        >
                                                            <span className="min-w-0 flex-1 truncate text-[12px] text-slate-700 dark:text-slate-200">
                                                                {item.label}
                                                            </span>
                                                            {item.meta && (
                                                                <span className="shrink-0 whitespace-nowrap text-[10px] text-slate-400 dark:text-slate-500">
                                                                    {item.meta}
                                                                </span>
                                                            )}
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="px-2 py-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                                                {card.emptyLabel ?? "Nothing here yet."}
                                            </p>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    )}

                {launcherMode && !agentActive && statPills && statPills.length > 0 && (
                    <div className="mt-4 flex flex-wrap justify-center gap-3">
                        {statPills.map((pill, index) => (
                            <React.Fragment key={pill.id}>
                                {index > 0 && (
                                    <span className="text-slate-200 dark:text-slate-700">·</span>
                                )}
                                <span
                                    className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 dark:text-slate-500"
                                    title={pill.title}
                                >
                                    <span
                                        className={cn(
                                            "font-semibold",
                                            pill.valueClassName ??
                                                "text-slate-600 dark:text-slate-300",
                                        )}
                                    >
                                        {pill.value}
                                    </span>{" "}
                                    {pill.label}
                                </span>
                            </React.Fragment>
                        ))}
                    </div>
                )}
            </section>

            <section
                className={cn(
                    "grid w-full gap-3 px-4 transition-all duration-500 motion-reduce:transition-none sm:px-6",
                    isWorkspaceActive
                        ? "max-h-[4000px] translate-y-0 pt-3 opacity-100 motion-reduce:transform-none"
                        : "pointer-events-none max-h-0 -translate-y-3 overflow-hidden opacity-0 motion-reduce:transform-none",
                )}
                aria-label="Progressive tools panel"
            >
                {isWorkspaceActive && selectedTool && renderToolBody(selectedTool)}
            </section>
        </div>
    )

    return <>{renderShell(content)}</>
}
