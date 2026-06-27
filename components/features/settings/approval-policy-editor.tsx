"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle2, Loader2, Save, ShieldCheck } from "lucide-react"

import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Label } from "@/components/atomic/label"
import { cn } from "@/lib/utils"
import type { ApprovalPolicyProfile } from "@/packages/domains/contracts/src/schemas"

type LoadState =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "error"; message: string }

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "error"; message: string }

const EMPTY_PROFILE: ApprovalPolicyProfile = {
  version: "1.0.0",
  allows_identified_pii: false,
  allowed_jurisdictions: ["US"],
  max_retention_days: 365,
  low_risk_max_cost_usd: 50000,
  require_human_if_policy_exception: true,
}

export function ApprovalPolicyEditor() {
  const [profile, setProfile] = useState<ApprovalPolicyProfile>(EMPTY_PROFILE)
  const [jurisdictionText, setJurisdictionText] = useState("US")
  const [load, setLoad] = useState<LoadState>({ kind: "loading" })
  const [save, setSave] = useState<SaveState>({ kind: "idle" })

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const res = await fetch("/api/contracts/policy")
        const data = await res.json()
        if (!active) return
        if (res.ok && data.profile) {
          setProfile(data.profile as ApprovalPolicyProfile)
          setJurisdictionText((data.profile.allowed_jurisdictions as string[]).join(", "))
          setLoad({ kind: "ready" })
        } else {
          setLoad({ kind: "error", message: data?.error ?? "Failed to load policy" })
        }
      } catch {
        if (active) setLoad({ kind: "error", message: "Failed to load policy" })
      }
    })()
    return () => {
      active = false
    }
  }, [])

  function update<K extends keyof ApprovalPolicyProfile>(key: K, value: ApprovalPolicyProfile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }))
    setSave({ kind: "idle" })
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const allowed_jurisdictions = jurisdictionText
      .split(",")
      .map((j) => j.trim().toUpperCase())
      .filter(Boolean)

    const payload: ApprovalPolicyProfile = { ...profile, allowed_jurisdictions }

    setSave({ kind: "saving" })
    try {
      const res = await fetch("/api/contracts/policy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setSave({ kind: "error", message: data?.error ?? "Failed to save policy" })
        return
      }
      setProfile(data.profile as ApprovalPolicyProfile)
      setJurisdictionText((data.profile.allowed_jurisdictions as string[]).join(", "))
      setSave({ kind: "saved" })
    } catch {
      setSave({ kind: "error", message: "Failed to save policy" })
    }
  }

  if (load.kind === "loading") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading approval policy…
      </div>
    )
  }

  if (load.kind === "error") {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
        <AlertTriangle className="h-4 w-4" />
        {load.message}
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="policy-version">Policy version</Label>
          <Input
            id="policy-version"
            value={profile.version}
            onChange={(e) => update("version", e.target.value)}
            placeholder="1.0.0"
          />
        </div>
        <div>
          <Label htmlFor="policy-jurisdictions">Allowed jurisdictions</Label>
          <Input
            id="policy-jurisdictions"
            value={jurisdictionText}
            onChange={(e) => setJurisdictionText(e.target.value)}
            placeholder="US, EU"
          />
          <p className="mt-1 text-xs text-muted-foreground">Comma-separated (e.g. US, EU).</p>
        </div>
        <div>
          <Label htmlFor="policy-retention">Max retention (days)</Label>
          <Input
            id="policy-retention"
            type="number"
            min={1}
            value={profile.max_retention_days}
            onChange={(e) => update("max_retention_days", Number(e.target.value) || 0)}
          />
        </div>
        <div>
          <Label htmlFor="policy-cost">Low-risk cost ceiling (USD)</Label>
          <Input
            id="policy-cost"
            type="number"
            min={0}
            value={profile.low_risk_max_cost_usd}
            onChange={(e) => update("low_risk_max_cost_usd", Number(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-border/60 bg-card/40 p-4">
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={profile.allows_identified_pii}
            onChange={(e) => update("allows_identified_pii", e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          <span className="font-medium">Allow identified PII</span>
        </label>
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={profile.require_human_if_policy_exception}
            onChange={(e) => update("require_human_if_policy_exception", e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          <span className="font-medium">Require human approval on policy exception</span>
        </label>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={save.kind === "saving"}>
          {save.kind === "saving" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save policy
        </Button>

        {save.kind === "saved" && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Saved
          </span>
        )}
        {save.kind === "error" && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-4 w-4" />
            {save.message}
          </span>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-indigo-700 dark:border-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          This is the active governance envelope enforced on every NeedContract policy precheck.
          Tightening it blocks more requests at intake; loosening it admits more.
        </span>
      </div>
    </form>
  )
}
