"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useMemo, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  ClipboardCheck,
  Eye,
  EyeOff,
  GitBranch,
  ShieldAlert,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { StrategicForesight } from "../components/strategic-foresight"

type StageId =
  | "intake"
  | "research"
  | "evidence"
  | "scenario"
  | "recommendation"
  | "action-plan"
  | "brief"

interface Stage {
  id: StageId
  label: string
  subtitle: string
  gate?: "A" | "B" | "C"
}

const STAGES: Stage[] = [
  { id: "intake", label: "Session Bootstrap", subtitle: "Objective, horizon, constraints" },
  { id: "research", label: "Research Sweep", subtitle: "Competitive and evidence scan" },
  { id: "evidence", label: "Evidence Ledger", subtitle: "Adjudicate claims and provenance", gate: "A" },
  { id: "scenario", label: "Scenario Studio", subtitle: "Base/Upside/Downside + triggers", gate: "B" },
  { id: "recommendation", label: "Recommendation Board", subtitle: "Rank and choose strategic path", gate: "C" },
  { id: "action-plan", label: "Action Plan", subtitle: "Owners, timeline, dependencies" },
  { id: "brief", label: "Executive Brief", subtitle: "Memo + scenario table + owner plan" },
]

const PASS_STAGES: Record<StageId, number> = {
  intake: 0,
  research: 1,
  evidence: 2,
  scenario: 3,
  recommendation: 4,
  "action-plan": 5,
  brief: 6,
}

export default function ForesightMockPage() {
  const [activeStage, setActiveStage] = useState<StageId>("intake")
  const [showBaseline, setShowBaseline] = useState(false)
  const [showAudit, setShowAudit] = useState(false)

  const activeStageMeta = useMemo(
    () => STAGES.find((stage) => stage.id === activeStage) ?? STAGES[0],
    [activeStage],
  )

  return (
    <div className="flex min-h-screen flex-col overflow-y-auto bg-[#020617] p-8 text-slate-300">
      <header className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-8 text-left">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-200">
            <Sparkles className="mr-2 h-3 w-3" />
            Design-Token Aligned Mock
          </Badge>
          <Badge className="border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
            Progressive Maturity Flow
          </Badge>
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <h1 className="text-4xl font-black uppercase tracking-tighter text-white font-mono">
              Strategic Foresight <span className="text-amber-400">Workflow Shell</span>
            </h1>
            <p className="max-w-4xl text-sm text-slate-400">
              This mock extends the current Foresight UI into Surveillance -&gt; Synthesis -&gt; Authoring, using minimal dark surfaces,
              contextual panel visibility, and gate-based progression.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setShowBaseline((state) => !state)}
              className="border-white/15 bg-white/5 text-xs font-black uppercase tracking-[0.18em] text-slate-200 hover:bg-white/10"
            >
              {showBaseline ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
              {showBaseline ? "Hide" : "Show"} Baseline Panel
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAudit((state) => !state)}
              className="border-white/15 bg-white/5 text-xs font-black uppercase tracking-[0.18em] text-slate-200 hover:bg-white/10"
            >
              {showAudit ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
              {showAudit ? "Hide" : "Show"} Audit Panel
            </Button>
            <Link href="/research-lab/campaigns">
              <Button variant="outline" className="border-slate-700 bg-slate-900 text-xs font-black uppercase tracking-[0.18em] text-slate-200 hover:bg-slate-800">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="mb-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage, index) => {
          const selected = stage.id === activeStage
          const passed = index < PASS_STAGES[activeStage]
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveStage(stage.id)}
              className={cn(
                "rounded-lg border px-4 py-3 text-left transition-all",
                selected
                  ? "border-amber-500/50 bg-amber-500/10 shadow-lg shadow-amber-500/10"
                  : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={cn("text-[10px] font-black uppercase tracking-[0.18em]", selected ? "text-amber-200" : "text-slate-500")}>Screen {index + 1}</p>
                {passed ? (
                  <span className="inline-flex items-center text-[10px] font-black uppercase tracking-[0.14em] text-emerald-300">
                    <BadgeCheck className="mr-1 h-3.5 w-3.5" /> Done
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 text-sm font-black uppercase tracking-tight text-white">{stage.label}</h2>
              <p className="mt-1 text-xs text-slate-400">{stage.subtitle}</p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  {index < 2 ? "Surveillance" : index < 5 ? "Synthesis" : "Authoring"}
                </p>
            </button>
          )
        })}
      </section>

        <section className={cn("grid gap-6", showBaseline || showAudit ? "xl:grid-cols-[420px_minmax(0,1fr)_320px]" : "xl:grid-cols-[minmax(0,1fr)_320px]")}>
          {showBaseline ? (
            <aside className="space-y-6">
              <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
                <CardHeader className="pb-3">
                  <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Current UI Baseline</CardTitle>
                </CardHeader>
                <CardContent>
                  <StrategicForesight />
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
                <CardHeader className="pb-3">
                  <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Decision Frame</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <InfoRow label="Objective" value="Select 2027 launch posture for high-risk oncology cohort." />
                  <InfoRow label="Horizon" value="Q4 2026 to Q2 2027" />
                  <InfoRow label="Constraints" value="Budget cap, payer evidence threshold, safety-first narrative" />
                  <InfoRow label="Owner" value="Market Strategy + Clinical Lead" />
                </CardContent>
              </Card>
            </aside>
          ) : null}

          <main className="space-y-6">
            <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
            <CardHeader className="pb-3">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Decision Frame</CardTitle>
            </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <InfoRow label="Objective" value="Select 2027 launch posture for high-risk oncology cohort." />
                <InfoRow label="Horizon" value="Q4 2026 to Q2 2027" />
                <InfoRow label="Constraints" value="Budget cap, payer evidence threshold, safety-first narrative" />
                <InfoRow label="Owner" value="Market Strategy + Clinical Lead" />
            </CardContent>
          </Card>

            <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
            <CardHeader className="border-b border-white/10 pb-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                    <CardTitle className="text-lg font-black uppercase tracking-tight text-white font-mono">{activeStageMeta.label}</CardTitle>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{activeStageMeta.subtitle}</p>
                </div>
                {activeStageMeta.gate ? (
                  <Badge className="border-none bg-amber-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-amber-200">
                    Gate {activeStageMeta.gate}
                  </Badge>
                ) : (
                  <Badge className="border-none bg-cyan-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-cyan-200">
                    Workflow Stage
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <StageBody stage={activeStage} />
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard title="Evidence Coverage" value="76%" detail="11 validated sources" icon={BarChart3} />
            <MetricCard title="Open Risks" value="4" detail="2 high · 2 moderate" icon={ShieldAlert} />
            <MetricCard title="Loop Latency" value="08m" detail="agent median cycle" icon={Timer} />
          </div>
        </main>

        {showAudit ? (
          <aside className="space-y-6">
            <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
              <CardHeader className="pb-3">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Audit Deltas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-slate-300">
                <DeltaItem text="Existing orange Foresight visual style preserved." />
                <DeltaItem text="Added explicit gate-driven workflow (A/B/C)." />
                <DeltaItem text="Introduced stage-specific work surfaces for evidence/scenarios/recommendations." />
                <DeltaItem text="Added deterministic executive brief output stage." />
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
              <CardHeader className="pb-3">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Action Strip Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <ActionButton text="Approve Evidence" />
                <ActionButton text="Approve Scenarios" />
                <ActionButton text="Approve Recommendation" />
                <Button className="w-full bg-green-500 text-xs font-black uppercase tracking-[0.16em] text-slate-950 hover:bg-green-400">
                  Generate Executive Brief <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </aside>
        ) : null}
      </section>
    </div>
  )
}

function StageBody({ stage }: { stage: StageId }) {
  if (stage === "intake") {
    return (
      <StagePanel icon={<Target className="h-4 w-4" />} title="Session Bootstrap" tone="orange">
        <p>Capture objective, horizon, constraints, and success criteria before analysis starts.</p>
        <p>Creates the decision frame that all downstream evidence and scenarios reference.</p>
      </StagePanel>
    )
  }

  if (stage === "research") {
    return (
      <div className="space-y-3">
        <StagePanel icon={<TrendingUp className="h-4 w-4" />} title="Research Sweep" tone="cyan">
          <p>Competitor Zenith-01 delayed Phase IIb readout by one quarter.</p>
          <p>EU payer bulletin raises evidence expectations for premium positioning.</p>
          <p>Advisory panel preference shifts toward safety-first comparative narrative.</p>
        </StagePanel>
      </div>
    )
  }

  if (stage === "evidence") {
    return (
      <StagePanel icon={<ClipboardCheck className="h-4 w-4" />} title="Evidence Ledger + Gate A" tone="amber">
        <p>Analyst approves/rejects each claim with rationale and source provenance.</p>
        <p>Unresolved evidence blocks progression to scenario synthesis.</p>
      </StagePanel>
    )
  }

  if (stage === "scenario") {
    return (
      <div className="grid gap-3 md:grid-cols-3">
        <StagePanel icon={<GitBranch className="h-4 w-4" />} title="Base" tone="slate">
          <p>Controlled acceleration with moderate payer negotiation risk.</p>
        </StagePanel>
        <StagePanel icon={<TrendingUp className="h-4 w-4" />} title="Upside" tone="emerald">
          <p>Fast enrollment rebound and differentiated safety narrative improve uptake.</p>
        </StagePanel>
        <StagePanel icon={<ShieldAlert className="h-4 w-4" />} title="Downside" tone="rose">
          <p>Competitor surprise endpoint and reimbursement drag delay launch window.</p>
        </StagePanel>
      </div>
    )
  }

  if (stage === "recommendation") {
    return (
      <StagePanel icon={<Sparkles className="h-4 w-4" />} title="Recommendation Board + Gate C" tone="orange">
        <p>Recommended path: accelerate enrollment while reinforcing payer-facing safety evidence.</p>
        <p>Tradeoff: increased near-term medical affairs investment.</p>
      </StagePanel>
    )
  }

  if (stage === "action-plan") {
    return (
      <StagePanel icon={<ClipboardCheck className="h-4 w-4" />} title="Action Plan Builder" tone="violet">
        <p>Clinical Ops: finalize enrollment plan (2 weeks).</p>
        <p>Market Access: pre-brief EU payer groups (3 weeks).</p>
        <p>Med Affairs: publish safety-first narrative pack (4 weeks).</p>
      </StagePanel>
    )
  }

  return (
    <StagePanel icon={<BadgeCheck className="h-4 w-4" />} title="Executive Brief Artifact" tone="emerald">
      <p>Compiled from approved snapshot hash with memo + scenario table + owner-timeline action plan.</p>
      <p>Export targets: PDF brief, DOCX board pack, provenance appendix.</p>
    </StagePanel>
  )
}

function StagePanel({ icon, title, tone, children }: { icon: ReactNode; title: string; tone: "orange" | "amber" | "cyan" | "emerald" | "rose" | "violet" | "slate"; children: ReactNode }) {
  const toneClass = {
    orange: "border-orange-500/30 bg-orange-500/10 text-orange-100",
    amber: "border-amber-500/30 bg-amber-500/10 text-amber-100",
    cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-100",
    emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-100",
    rose: "border-rose-500/30 bg-rose-500/10 text-rose-100",
    violet: "border-violet-500/30 bg-violet-500/10 text-violet-100",
    slate: "border-slate-700 bg-slate-800/40 text-slate-100",
  } as const

  return (
    <div className={cn("rounded-lg border p-4", toneClass[tone])}>
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <h3 className="text-xs font-black uppercase tracking-[0.16em] font-mono">{title}</h3>
      </div>
      <div className="space-y-2 text-sm text-slate-100">{children}</div>
    </div>
  )
}

function MetricCard({ title, value, detail, icon: Icon }: { title: string; value: string; detail: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="border-white/10 bg-white/5 backdrop-blur-lg text-left">
      <CardContent className="pt-5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">{title}</p>
          <Icon className="h-4 w-4 text-slate-400" />
        </div>
        <p className="mt-1 text-3xl font-black italic tracking-tight text-white">{value}</p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{detail}</p>
      </CardContent>
    </Card>
  )
}

function DeltaItem({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs font-semibold text-slate-200">
      {text}
    </div>
  )
}

function ActionButton({ text }: { text: string }) {
  return (
    <Button variant="outline" className="w-full border-white/15 bg-white/5 text-xs font-black uppercase tracking-[0.16em] text-slate-200 hover:bg-white/10">
      {text}
    </Button>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="text-xs font-semibold text-slate-200">{value}</p>
    </div>
  )
}
