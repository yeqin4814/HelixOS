"use client"

import * as React from "react"
import { Check, ChevronDown, Target } from "lucide-react"
import type { ProtocolFocus } from "@helix/protocol"
import { filterPortfolioByFocus, isFocusEmpty } from "@helix/protocol"
import { cn } from "@/lib/utils"
import { PORTFOLIO } from "../fleet/mock-portfolio"

interface FocusChipProps {
    focus: ProtocolFocus
    onToggleTherapeuticArea: (id: string) => void
    onToggleProgram: (id: string) => void
    onClear: () => void
}

/**
 * Launcher-hero chip that opens a picker for the user's focused therapeutic
 * areas / programs. Controlled — focus state is owned by the page so the fleet
 * and quick-start surfaces can react to the same selection.
 */
export function FocusChip({
    focus,
    onToggleTherapeuticArea,
    onToggleProgram,
    onClear,
}: FocusChipProps): React.JSX.Element {
    const [open, setOpen] = React.useState(false)
    const menuRef = React.useRef<HTMLDivElement | null>(null)
    const triggerRef = React.useRef<HTMLButtonElement | null>(null)

    React.useEffect(() => {
        if (!open) return
        function onOutsideClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") {
                setOpen(false)
                triggerRef.current?.focus()
            }
        }
        document.addEventListener("mousedown", onOutsideClick)
        document.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("mousedown", onOutsideClick)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [open])

    const empty = isFocusEmpty(focus)
    const focusedProgramCount = empty
        ? 0
        : filterPortfolioByFocus(PORTFOLIO, focus).reduce(
              (sum, ta) => sum + ta.programs.length,
              0,
          )
    const label = empty
        ? "All programs"
        : `${focusedProgramCount} program${focusedProgramCount === 1 ? "" : "s"} in focus`

    return (
        <div className="relative" ref={menuRef}>
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={open}
                className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors",
                    empty
                        ? "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        : "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200",
                )}
            >
                <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Focus: {label}</span>
                <ChevronDown
                    className={cn(
                        "h-3.5 w-3.5 shrink-0 transition-transform",
                        open && "rotate-180",
                    )}
                    aria-hidden="true"
                />
            </button>

            {open && (
                <div
                    role="menu"
                    aria-label="Focus selection"
                    className="absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.1)] animate-in fade-in slide-in-from-top-2 duration-150 motion-reduce:animate-none dark:border-slate-700 dark:bg-slate-900"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                            Focus on
                        </span>
                        <button
                            type="button"
                            onClick={onClear}
                            disabled={empty}
                            className="text-[11px] font-medium text-indigo-600 transition-colors hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-300 dark:text-indigo-300 dark:disabled:text-slate-600"
                        >
                            Clear
                        </button>
                    </div>
                    <div className="max-h-[320px] overflow-y-auto p-2">
                        {PORTFOLIO.map((ta) => {
                            const taChecked = focus.therapeuticAreaIds.includes(
                                ta.id,
                            )
                            return (
                                <div key={ta.id} className="mb-1.5 last:mb-0">
                                    <FocusRow
                                        label={ta.name}
                                        checked={taChecked}
                                        onToggle={() =>
                                            onToggleTherapeuticArea(ta.id)
                                        }
                                        emphasis
                                    />
                                    <div className="ml-3 border-l border-slate-100 pl-1 dark:border-slate-800">
                                        {ta.programs.map((program) => {
                                            const checked =
                                                taChecked ||
                                                focus.programIds.includes(
                                                    program.id,
                                                )
                                            return (
                                                <FocusRow
                                                    key={program.id}
                                                    label={`${program.compoundCode} · ${program.name}`}
                                                    checked={checked}
                                                    // When the TA is focused, its
                                                    // programs are implied — the row
                                                    // is shown checked but disabled.
                                                    disabled={taChecked}
                                                    onToggle={() =>
                                                        onToggleProgram(
                                                            program.id,
                                                        )
                                                    }
                                                />
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

function FocusRow({
    label,
    checked,
    onToggle,
    emphasis,
    disabled,
}: {
    label: string
    checked: boolean
    onToggle: () => void
    emphasis?: boolean
    disabled?: boolean
}) {
    return (
        <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={checked}
            disabled={disabled}
            onClick={onToggle}
            className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors",
                disabled
                    ? "cursor-not-allowed opacity-60"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800",
            )}
        >
            <span
                className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                    checked
                        ? "border-indigo-500 bg-indigo-500 text-white"
                        : "border-slate-300 dark:border-slate-600",
                )}
                aria-hidden="true"
            >
                {checked && <Check className="h-3 w-3" />}
            </span>
            <span
                className={cn(
                    "min-w-0 flex-1 truncate text-[12px]",
                    emphasis
                        ? "font-semibold text-slate-700 dark:text-slate-200"
                        : "text-slate-600 dark:text-slate-300",
                )}
            >
                {label}
            </span>
        </button>
    )
}
