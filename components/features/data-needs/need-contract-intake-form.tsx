"use client"

import { useMemo, useState } from "react"
import { AlertTriangle, Loader2, ShieldCheck, Send, Sparkles } from "lucide-react"

import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Label } from "@/components/atomic/label"
import { cn } from "@/lib/utils"
import {
  buildNeedContractFromForm,
  computeFormPolicyWarnings,
  emptyNeedContractForm,
  validateNeedContractForm,
  type NeedContractFormErrors,
  type NeedContractFormState,
} from "@/lib/services/contracts/need-contract-form-model"

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; id: string }
  | { kind: "error"; message: string; policyReasons?: string[] }

interface NeedContractIntakeFormProps {
  onSubmitted?: () => void
}

interface DraftFieldMeta {
  key: keyof NeedContractFormState
  confidence: number
  provenance: string
}

type DraftState =
  | { kind: "idle" }
  | { kind: "drafting" }
  | { kind: "ready"; overallConfidence: number; applied: DraftFieldMeta[] }
  | { kind: "error"; message: string }

function confidenceTone(confidence: number): string {
  if (confidence >= 0.75) return "text-emerald-600 dark:text-emerald-400"
  if (confidence >= 0.5) return "text-amber-600 dark:text-amber-400"
  return "text-rose-600 dark:text-rose-400"
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{message}</p>
}

export function NeedContractIntakeForm({ onSubmitted }: NeedContractIntakeFormProps) {
  const [form, setForm] = useState<NeedContractFormState>(emptyNeedContractForm)
  const [errors, setErrors] = useState<NeedContractFormErrors>({})
  const [submit, setSubmit] = useState<SubmitState>({ kind: "idle" })
  const [brief, setBrief] = useState("")
  const [draft, setDraft] = useState<DraftState>({ kind: "idle" })

  const policyWarnings = useMemo(() => computeFormPolicyWarnings(form), [form])

  function update<K extends keyof NeedContractFormState>(key: K, value: NeedContractFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleDraft() {
    if (!brief.trim()) return
    setDraft({ kind: "drafting" })
    try {
      const res = await fetch("/api/contracts/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief }),
      })
      const data = await res.json()
      if (!res.ok || !data?.draft) {
        setDraft({ kind: "error", message: data?.error ?? "Drafting failed" })
        return
      }
      const fields = data.draft.fields as Partial<NeedContractFormState>
      const fieldConfidence = data.draft.fieldConfidence as Record<string, number>
      const provenance = data.draft.provenance as Record<string, string>

      // Apply the drafted values as suggestions the human can still edit.
      setForm((prev) => ({ ...prev, ...fields }))

      const applied: DraftFieldMeta[] = (Object.keys(fields) as Array<keyof NeedContractFormState>).map(
        (key) => ({
          key,
          confidence: fieldConfidence[key as string] ?? 0,
          provenance: provenance[key as string] ?? "",
        })
      )
      setDraft({ kind: "ready", overallConfidence: data.draft.overallConfidence, applied })
    } catch {
      setDraft({ kind: "error", message: "Network error while drafting" })
    }
  }

  function num(key: keyof NeedContractFormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      update(key, (Number(e.target.value) || 0) as never)
  }

  function text(key: keyof NeedContractFormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      update(key, e.target.value as never)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validation = validateNeedContractForm(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) {
      setSubmit({ kind: "error", message: "Please correct the highlighted fields." })
      return
    }

    const built = buildNeedContractFromForm(form, {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    })
    if (!built.ok) {
      setSubmit({ kind: "error", message: built.error })
      return
    }

    setSubmit({ kind: "submitting" })
    try {
      const res = await fetch("/api/contracts/needs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ needContract: built.needContract }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmit({
          kind: "error",
          message: data?.error ?? "Submission failed",
          policyReasons: data?.policyReasons,
        })
        return
      }
      setSubmit({ kind: "success", id: data.needContract.id })
      setForm(emptyNeedContractForm())
      setErrors({})
      onSubmitted?.()
    } catch (err) {
      setSubmit({
        kind: "error",
        message: err instanceof Error ? err.message : "Network error",
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" aria-label="NeedContract intake form">
      {/* Agent-assisted drafting from a free-text brief */}
      <section className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 dark:border-indigo-800 dark:bg-indigo-900/15">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            Draft from a brief
          </h3>
        </div>
        <textarea
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          rows={2}
          placeholder="Describe the need in plain language — e.g. 'Assess adult diabetes patients in the EU using de-identified data, retain 365 days, budget $75,000.'"
          className="w-full resize-y rounded-md border border-border bg-background p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
          aria-label="Decision brief"
        />
        <div className="mt-2 flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDraft}
            disabled={draft.kind === "drafting" || !brief.trim()}
          >
            {draft.kind === "drafting" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Draft fields
          </Button>
          {draft.kind === "ready" && (
            <span className={cn("text-xs font-medium", confidenceTone(draft.overallConfidence))}>
              {draft.applied.length} field{draft.applied.length === 1 ? "" : "s"} suggested ·{" "}
              {Math.round(draft.overallConfidence * 100)}% confidence
            </span>
          )}
          {draft.kind === "error" && (
            <span className="text-xs font-medium text-rose-600 dark:text-rose-400">{draft.message}</span>
          )}
        </div>
        {draft.kind === "ready" && draft.applied.length > 0 && (
          <ul className="mt-3 space-y-1 border-t border-indigo-200/60 pt-2 dark:border-indigo-800/60">
            {draft.applied.map((meta) => (
              <li key={String(meta.key)} className="flex items-start gap-2 text-xs">
                <span className={cn("font-mono font-semibold", confidenceTone(meta.confidence))}>
                  {Math.round(meta.confidence * 100)}%
                </span>
                <span className="text-muted-foreground">
                  <span className="font-medium text-foreground">{String(meta.key)}</span>
                  {meta.provenance ? ` — ${meta.provenance}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[11px] text-muted-foreground">
          Suggestions are pre-filled below for your review — nothing is submitted until you confirm.
        </p>
      </section>

      {/* Inline policy precheck banner */}
      <div
        className={cn(
          "rounded-lg border p-3 flex items-start gap-3 text-sm",
          policyWarnings.length === 0
            ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
            : "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-300"
        )}
        role="status"
        aria-live="polite"
      >
        {policyWarnings.length === 0 ? (
          <>
            <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0" />
            <span>Passes low-risk policy pre-check. Eligible for fast-track review.</span>
          </>
        ) : (
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Policy pre-check warnings ({policyWarnings.length})</p>
              <ul className="mt-1 list-disc pl-4 space-y-0.5">
                {policyWarnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <Label htmlFor="decision_intent">Decision intent</Label>
          <Input id="decision_intent" value={form.decision_intent} onChange={text("decision_intent")} placeholder="What decision does this data enable?" />
          <FieldError message={errors.decision_intent} />
        </div>
        <div>
          <Label htmlFor="stakeholder">Stakeholder</Label>
          <Input id="stakeholder" value={form.stakeholder} onChange={text("stakeholder")} placeholder="Requesting team" />
          <FieldError message={errors.stakeholder} />
        </div>
        <div>
          <Label htmlFor="created_by">Created by</Label>
          <Input id="created_by" value={form.created_by} onChange={text("created_by")} placeholder="you@org.com" />
          <FieldError message={errors.created_by} />
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Population</h3>
        <div>
          <Label htmlFor="population_description">Description</Label>
          <Input id="population_description" value={form.population_description} onChange={text("population_description")} placeholder="Cohort description" />
          <FieldError message={errors.population_description} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="omop_filters">OMOP filters</Label>
            <Input id="omop_filters" value={form.omop_filters} onChange={text("omop_filters")} placeholder="condition:123, drug:456" />
          </div>
          <div>
            <Label htmlFor="code_lists">Code lists</Label>
            <Input id="code_lists" value={form.code_lists} onChange={text("code_lists")} placeholder="icd10:E11, ..." />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Primary measure</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="measure_name">Name</Label>
            <Input id="measure_name" value={form.measure_name} onChange={text("measure_name")} />
            <FieldError message={errors.measure_name} />
          </div>
          <div>
            <Label htmlFor="measure_definition">Definition</Label>
            <Input id="measure_definition" value={form.measure_definition} onChange={text("measure_definition")} />
            <FieldError message={errors.measure_definition} />
          </div>
          <div>
            <Label htmlFor="measure_unit">Unit</Label>
            <Input id="measure_unit" value={form.measure_unit} onChange={text("measure_unit")} placeholder="count" />
            <FieldError message={errors.measure_unit} />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Temporal &amp; grain</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="baseline_date">Baseline date</Label>
            <Input id="baseline_date" type="date" value={form.baseline_date} onChange={text("baseline_date")} />
            <FieldError message={errors.baseline_date} />
          </div>
          <div>
            <Label htmlFor="lookback_days">Lookback days</Label>
            <Input id="lookback_days" type="number" min={0} value={form.lookback_days} onChange={num("lookback_days")} />
          </div>
          <div>
            <Label htmlFor="freshness_cadence_hours">Freshness cadence (h)</Label>
            <Input id="freshness_cadence_hours" type="number" min={1} value={form.freshness_cadence_hours} onChange={num("freshness_cadence_hours")} />
            <FieldError message={errors.freshness_cadence_hours} />
          </div>
          <div>
            <Label htmlFor="atomic_unit">Atomic unit</Label>
            <Input id="atomic_unit" value={form.atomic_unit} onChange={text("atomic_unit")} placeholder="patient" />
            <FieldError message={errors.atomic_unit} />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="dimensions">Dimensions</Label>
            <Input id="dimensions" value={form.dimensions} onChange={text("dimensions")} placeholder="site, region" />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Policy envelope</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="pii_handling">PII handling</Label>
            <select
              id="pii_handling"
              value={form.pii_handling}
              onChange={(e) => update("pii_handling", e.target.value as NeedContractFormState["pii_handling"])}
              className="border-input h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              <option value="none">None</option>
              <option value="deidentified">De-identified</option>
              <option value="identified">Identified</option>
            </select>
          </div>
          <div>
            <Label htmlFor="jurisdiction">Jurisdiction</Label>
            <Input id="jurisdiction" value={form.jurisdiction} onChange={text("jurisdiction")} placeholder="US" />
            <FieldError message={errors.jurisdiction} />
          </div>
          <div>
            <Label htmlFor="retention_days">Retention days</Label>
            <Input id="retention_days" type="number" min={1} value={form.retention_days} onChange={num("retention_days")} />
            <FieldError message={errors.retention_days} />
          </div>
          <div className="md:col-span-3">
            <Label htmlFor="allowed_uses">Allowed uses</Label>
            <Input id="allowed_uses" value={form.allowed_uses} onChange={text("allowed_uses")} placeholder="analysis, reporting" />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Acceptance gates &amp; economics</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="min_completeness_pct">Min completeness %</Label>
            <Input id="min_completeness_pct" type="number" min={0} max={100} value={form.min_completeness_pct} onChange={num("min_completeness_pct")} />
          </div>
          <div>
            <Label htmlFor="max_latency_hours">Max latency (h)</Label>
            <Input id="max_latency_hours" type="number" min={1} value={form.max_latency_hours} onChange={num("max_latency_hours")} />
            <FieldError message={errors.max_latency_hours} />
          </div>
          <div>
            <Label htmlFor="quality_score">Quality score</Label>
            <Input id="quality_score" type="number" min={0} max={100} value={form.quality_score} onChange={num("quality_score")} />
          </div>
          <div>
            <Label htmlFor="cost_ceiling_usd">Cost ceiling (USD)</Label>
            <Input id="cost_ceiling_usd" type="number" min={0} value={form.cost_ceiling_usd} onChange={num("cost_ceiling_usd")} />
          </div>
          <div>
            <Label htmlFor="expected_roi_usd">Expected ROI (USD)</Label>
            <Input id="expected_roi_usd" type="number" min={0} value={form.expected_roi_usd} onChange={num("expected_roi_usd")} />
            <FieldError message={errors.expected_roi_usd} />
          </div>
        </div>
      </section>

      {submit.kind === "error" && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/5 p-3 text-sm text-rose-700 dark:text-rose-300">
          <p className="font-semibold">{submit.message}</p>
          {submit.policyReasons && submit.policyReasons.length > 0 && (
            <ul className="mt-1 list-disc pl-4">
              {submit.policyReasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {submit.kind === "success" && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-3 text-sm text-emerald-700 dark:text-emerald-300">
          NeedContract <span className="font-mono">{submit.id.slice(0, 8)}</span> created as a draft.
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={submit.kind === "submitting"}>
          {submit.kind === "submitting" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit need request
        </Button>
      </div>
    </form>
  )
}
