"use client"

import * as React from "react"
import {
    Check,
    FileText,
    FlaskConical,
    NotebookPen,
    Plus,
    Search,
    ShieldCheck,
} from "lucide-react"
import type { EvidenceSource, EvidenceSourceKind } from "@helix/protocol"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { useEvidenceIntake } from "./use-evidence-intake"
import type { EvidenceIntakeService } from "./evidence-service"

const KIND_META: Record<
    EvidenceSourceKind,
    { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
    pubmed: { label: "PubMed", icon: FileText },
    clinicaltrials: { label: "ClinicalTrials.gov", icon: FlaskConical },
    "investigator-brochure": { label: "Investigator Brochure", icon: FileText },
    "internal-notebook": { label: "Research Notebook", icon: NotebookPen },
}

const FILTERS: Array<{ kind: EvidenceSourceKind; label: string }> = [
    { kind: "pubmed", label: "PubMed" },
    { kind: "clinicaltrials", label: "ClinicalTrials.gov" },
    { kind: "investigator-brochure", label: "Investigator Brochure" },
]

function SourceCard({
    source,
    grounded,
    onToggle,
}: {
    source: EvidenceSource
    grounded: boolean
    onToggle: () => void
}) {
    const meta = KIND_META[source.kind]
    const Icon = meta.icon
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/40">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                        <Badge
                            variant="outline"
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                        >
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            {meta.label}
                        </Badge>
                        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                            {source.citation}
                        </span>
                        {source.phiStripped && (
                            <span
                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"
                                title="PHI stripped before external routing (HIPAA/GDPR)"
                            >
                                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                PHI-safe
                            </span>
                        )}
                    </div>
                    <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        {source.title}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {source.snippet}
                    </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                        {source.relevance}%
                    </span>
                    <Button
                        size="sm"
                        variant={grounded ? "outline" : "default"}
                        onClick={onToggle}
                        aria-label={grounded ? "Remove from grounding" : "Add to grounding"}
                    >
                        {grounded ? (
                            <>
                                <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                Grounded
                            </>
                        ) : (
                            <>
                                <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                Ground
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export function EvidenceIntake({
    protocolId,
    service,
}: {
    protocolId?: string
    service?: EvidenceIntakeService
}) {
    const { snapshot, isLoading, search, ground, unground } =
        useEvidenceIntake(protocolId, service)
    const [query, setQuery] = React.useState("")
    const [activeKinds, setActiveKinds] = React.useState<EvidenceSourceKind[]>([])

    const groundedIds = React.useMemo(
        () => new Set((snapshot?.grounded ?? []).map((g) => g.id)),
        [snapshot],
    )

    const toggleKind = (kind: EvidenceSourceKind) => {
        setActiveKinds((prev) =>
            prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind],
        )
    }

    const runSearch = () => search({ text: query, kinds: activeKinds })

    if (isLoading || !snapshot) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center text-sm text-slate-400">
                Loading evidence intake…
            </div>
        )
    }

    return (
        <div className="grid w-full gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
            {/* Search + results */}
            <div className="min-w-0 space-y-3">
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center gap-2">
                        <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !snapshot.isSearching) {
                                    e.preventDefault()
                                    runSearch()
                                }
                            }}
                            placeholder="Search PubMed, ClinicalTrials.gov, and uploaded brochures…"
                            className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
                            aria-label="Evidence search query"
                        />
                        <Button size="sm" onClick={runSearch} disabled={snapshot.isSearching}>
                            {snapshot.isSearching ? "Searching…" : "Search"}
                        </Button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {FILTERS.map((f) => {
                            const active = activeKinds.includes(f.kind)
                            return (
                                <button
                                    key={f.kind}
                                    type="button"
                                    onClick={() => toggleKind(f.kind)}
                                    className={cn(
                                        "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                                        active
                                            ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200"
                                            : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800",
                                    )}
                                    aria-pressed={active}
                                >
                                    {f.label}
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="space-y-2">
                    {snapshot.results.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-400 dark:border-slate-700 dark:text-slate-500">
                            No sources match this query.
                        </div>
                    ) : (
                        snapshot.results.map((source) => (
                            <SourceCard
                                key={source.id}
                                source={source}
                                grounded={groundedIds.has(source.id)}
                                onToggle={() =>
                                    groundedIds.has(source.id)
                                        ? unground(source.id)
                                        : ground(source.id)
                                }
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Grounded rail */}
            <aside className="min-w-0 xl:sticky xl:top-4">
                <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                            Grounded evidence
                        </span>
                        <Badge variant="outline" className="text-[10px] text-slate-500">
                            {snapshot.grounded.length}
                        </Badge>
                    </div>
                    {snapshot.grounded.length === 0 ? (
                        <p className="py-6 text-center text-[12px] text-slate-400 dark:text-slate-500">
                            Ground sources to cite them in protocol blocks. Each
                            citation flows into the block&apos;s attribution signature.
                        </p>
                    ) : (
                        <ul className="space-y-2">
                            {snapshot.grounded.map((g) => (
                                <li
                                    key={g.id}
                                    className="rounded-lg border border-slate-200/80 p-2 dark:border-slate-700"
                                >
                                    <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                                        {g.citation}
                                    </p>
                                    <p className="mt-0.5 line-clamp-2 text-[12px] text-slate-600 dark:text-slate-300">
                                        {g.title}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </aside>
        </div>
    )
}

export default EvidenceIntake
