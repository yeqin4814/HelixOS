"use client"

import * as React from "react"
import { Bot, GitBranch, GitCommitHorizontal, Lock, Sparkles, User } from "lucide-react"
import type {
    AgentId,
    BlockDiff,
    ProtocolCommit,
} from "@helix/protocol"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { useVersionControl } from "./use-version-control"
import type { VersionControlService } from "./version-control-service"

function formatTime(iso: string): string {
    return new Date(iso).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

function AuthorGlyph({ agentId }: { agentId: AgentId }) {
    const isHuman = agentId === "human"
    return isHuman ? (
        <User className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
    ) : (
        <Bot className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-300" aria-hidden="true" />
    )
}

/* -------------------------------------------------------------------------- */
/* Red/green side-by-side diff (FR-3.3)                                       */
/* -------------------------------------------------------------------------- */

function DiffRow({ diff }: { diff: BlockDiff }) {
    return (
        <div className="rounded-lg border border-slate-200/80 dark:border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-1.5 dark:border-slate-800">
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {diff.blockId}
                </span>
                <Badge
                    variant="outline"
                    className={cn(
                        "text-[9px] font-semibold uppercase tracking-wide",
                        diff.kind === "insert" && "text-emerald-600 dark:text-emerald-400",
                        diff.kind === "delete" && "text-rose-600 dark:text-rose-400",
                        diff.kind === "modify" && "text-amber-600 dark:text-amber-400",
                    )}
                >
                    {diff.kind}
                </Badge>
            </div>
            <div className="grid gap-px sm:grid-cols-2">
                <div className="min-w-0 bg-rose-50/60 p-2 dark:bg-rose-500/10">
                    {diff.before != null ? (
                        <p className="break-words text-[12px] leading-relaxed text-rose-900 dark:text-rose-200">
                            <span className="select-none text-rose-400">− </span>
                            {diff.before}
                        </p>
                    ) : (
                        <p className="text-[11px] italic text-slate-400 dark:text-slate-500">
                            (no prior content)
                        </p>
                    )}
                </div>
                <div className="min-w-0 bg-emerald-50/60 p-2 dark:bg-emerald-500/10">
                    {diff.after != null ? (
                        <p className="break-words text-[12px] leading-relaxed text-emerald-900 dark:text-emerald-200">
                            <span className="select-none text-emerald-500">+ </span>
                            {diff.after}
                        </p>
                    ) : (
                        <p className="text-[11px] italic text-slate-400 dark:text-slate-500">
                            (deleted)
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}

/* -------------------------------------------------------------------------- */
/* Commit detail                                                              */
/* -------------------------------------------------------------------------- */

function CommitDetail({ commit }: { commit: ProtocolCommit }) {
    return (
        <div className="space-y-3">
            <div>
                <div className="flex items-center gap-2">
                    <GitCommitHorizontal className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {commit.message}
                    </h3>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono">{commit.shortHash}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                        <AuthorGlyph agentId={commit.authorId} />
                        {commit.authorName}
                    </span>
                    <span>·</span>
                    <span>{formatTime(commit.timestamp)}</span>
                </p>
            </div>

            {/* Semantic summary (FR-4.2) */}
            <div className="rounded-lg border border-indigo-200/70 bg-indigo-50 p-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Semantic summary
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-indigo-900 dark:text-indigo-100">
                    {commit.semanticSummary.text}
                </p>
            </div>

            {/* Diffs */}
            <div className="space-y-2">
                {commit.diffs.map((diff) => (
                    <DiffRow key={`${commit.id}-${diff.blockId}`} diff={diff} />
                ))}
            </div>
        </div>
    )
}

/* -------------------------------------------------------------------------- */
/* Version Control surface                                                    */
/* -------------------------------------------------------------------------- */

export function VersionControl({
    protocolId,
    service,
}: {
    protocolId?: string
    service?: VersionControlService
}) {
    const { snapshot, isLoading, selectBranch } = useVersionControl(
        protocolId,
        service,
    )
    const [selectedCommitId, setSelectedCommitId] = React.useState<string | null>(
        null,
    )

    const branchCommits = React.useMemo(() => {
        if (!snapshot) return []
        return snapshot.commits.filter((c) => c.branch === snapshot.activeBranch)
    }, [snapshot])

    const selectedCommit = React.useMemo(() => {
        if (!snapshot) return null
        const id = selectedCommitId ?? branchCommits[0]?.id
        return snapshot.commits.find((c) => c.id === id) ?? null
    }, [snapshot, selectedCommitId, branchCommits])

    if (isLoading || !snapshot) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-slate-400">
                Loading version history…
            </div>
        )
    }

    return (
        <div className="w-full space-y-3">
            {/* Branch selector */}
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Branch
                </span>
                {snapshot.branches.map((branch) => {
                    const isActive = branch.name === snapshot.activeBranch
                    return (
                        <button
                            key={branch.name}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => {
                                selectBranch(branch.name)
                                setSelectedCommitId(null)
                            }}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                                isActive
                                    ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200"
                                    : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
                            )}
                        >
                            <GitBranch className="h-3 w-3" aria-hidden="true" />
                            {branch.name}
                            {branch.isProtected && (
                                <Lock className="h-2.5 w-2.5 text-slate-400" aria-hidden="true" />
                            )}
                        </button>
                    )
                })}
            </div>

            <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
                {/* Commit timeline */}
                <div className="rounded-xl border border-slate-200/80 bg-white/80 dark:border-slate-700 dark:bg-slate-900/40">
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                            Commits
                        </span>
                        <Badge variant="outline" className="text-[10px] text-slate-500">
                            {branchCommits.length}
                        </Badge>
                    </div>
                    <ScrollArea className="max-h-[520px]">
                        <ul className="p-2">
                            {branchCommits.map((commit) => {
                                const isSelected = commit.id === selectedCommit?.id
                                return (
                                    <li key={commit.id}>
                                        <button
                                            type="button"
                                            aria-current={isSelected ? "true" : undefined}
                                            onClick={() => setSelectedCommitId(commit.id)}
                                            className={cn(
                                                "w-full rounded-lg border border-transparent p-2 text-left transition-colors",
                                                isSelected
                                                    ? "border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10"
                                                    : "hover:bg-slate-50 dark:hover:bg-slate-800/50",
                                            )}
                                        >
                                            <p className="truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                                                {commit.message}
                                            </p>
                                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                                                <span className="font-mono">{commit.shortHash}</span>
                                                <AuthorGlyph agentId={commit.authorId} />
                                                <span className="truncate">{commit.authorName}</span>
                                            </p>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </ScrollArea>
                </div>

                {/* Commit detail + diff */}
                <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/40">
                    {selectedCommit ? (
                        <CommitDetail commit={selectedCommit} />
                    ) : (
                        <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-400">
                            Select a commit to view its diff.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default VersionControl
