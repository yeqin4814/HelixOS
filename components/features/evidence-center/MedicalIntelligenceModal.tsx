"use client"

import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/atomic/dialog"
import { cn } from "@/lib/utils"
import {
  BrainCircuit,
  ClipboardList,
  FileText,
  MapPinned,
  Stethoscope,
  Users,
} from "lucide-react"

interface MedicalIntelligenceModalProps {
  isOpen: boolean
  onClose: () => void
  therapeuticArea: string
  product: string
}

type MedicalIntelligenceProfile = {
  headline: string
  summary: string
  region: string
  metrics: Array<{ label: string; value: string }>
  signals: Array<{ title: string; description: string; tags: string[] }>
  actions: Array<{ title: string; description: string; tags: string[] }>
  traces: Array<{ source: string; quote: string; tags: string[] }>
}

const DEFAULT_PROFILE: MedicalIntelligenceProfile = {
  headline: "Field signals are converging into evidence and launch action.",
  summary: "Medical teams are surfacing repeat observations across patient flow, treatment barriers, and narrative shifts. The next move is to formalize those observations into evidence planning rather than keeping them in note form.",
  region: "Multi-region",
  metrics: [
    { label: "Signals captured", value: "12" },
    { label: "Regions aligned", value: "3" },
    { label: "Narrative shift", value: "Emerging" },
    { label: "Action readiness", value: "Medium" },
  ],
  signals: [
    {
      title: "Patient dynamics",
      description: "Field notes suggest routine-practice friction is becoming visible before it appears in formal evidence packages.",
      tags: ["MSL", "Patient flow"],
    },
    {
      title: "Treatment barriers",
      description: "Teams are hearing repeat objections that should be translated into structured evidence asks.",
      tags: ["HCP", "Barriers"],
    },
    {
      title: "Scientific narrative",
      description: "KOL framing is moving, which creates a narrow window to update research and launch priorities.",
      tags: ["KOL", "Narrative"],
    },
  ],
  actions: [
    {
      title: "Create evidence gap brief",
      description: "Translate field notes into a prioritized evidence memo for research planning.",
      tags: ["Evidence", "Planning"],
    },
    {
      title: "Shape RWE hypothesis",
      description: "Convert routine-practice friction into a measurable RWE study question.",
      tags: ["RWE", "Study design"],
    },
    {
      title: "Refine launch narrative",
      description: "Update launch messaging around what the field now finds persuasive in practice.",
      tags: ["Launch", "Messaging"],
    },
  ],
  traces: [
    {
      source: "MSL weekly digest",
      quote: "Practice-level objections are becoming more consistent across calls, even if they are still captured informally.",
      tags: ["High confidence", "MSL"],
    },
    {
      source: "KOL discussion",
      quote: "The argument is shifting from whether the data exists to whether the story fits routine care decisions.",
      tags: ["Narrative", "KOL"],
    },
  ],
}

const PROFILE_BY_PRODUCT: Record<string, MedicalIntelligenceProfile> = {
  Daratumumab: {
    headline: "Community field narrative is shifting toward sequencing and patient-fit confidence.",
    summary: "MSL and KOL input suggests the next opportunity is not another generic efficacy recap but a clearer story on patient selection, downstream sequencing, and real-world care-path friction.",
    region: "US Northeast",
    metrics: [
      { label: "Signals captured", value: "21" },
      { label: "Regions aligned", value: "5" },
      { label: "Narrative shift", value: "Accelerating" },
      { label: "Action readiness", value: "High" },
    ],
    signals: [
      {
        title: "Patient dynamics",
        description: "Community sites are escalating later than academic centers, which changes how patient-fit evidence is discussed.",
        tags: ["MSL", "Community"],
      },
      {
        title: "Treatment barriers",
        description: "Sequencing confidence and downstream treatment impact remain the most common field objections.",
        tags: ["HCP", "Sequencing"],
      },
      {
        title: "Scientific narrative",
        description: "KOLs are moving toward a more precise patient-selection story rather than broad class familiarity.",
        tags: ["KOL", "Patient fit"],
      },
    ],
    actions: [
      {
        title: "Draft sequencing memo",
        description: "Package field objections into a concrete evidence-gap brief for research planning and lifecycle strategy.",
        tags: ["Evidence gap", "Lifecycle"],
      },
      {
        title: "Generate RWE question",
        description: "Design an RWE hypothesis around sequencing confidence and routine-practice patient selection.",
        tags: ["RWE", "Hypothesis"],
      },
      {
        title: "Refine launch message",
        description: "Shift launch support from efficacy reminders toward confidence in choosing the right patient and line.",
        tags: ["Launch", "Message fit"],
      },
    ],
    traces: [
      {
        source: "MSL roundtable",
        quote: "Community teams want more practical guidance on who is the right patient and what sequencing means downstream.",
        tags: ["MSL", "High confidence"],
      },
      {
        source: "KOL follow-up",
        quote: "The next evidence win is clarity on routine-care fit, not just repeating the headline efficacy story.",
        tags: ["KOL", "Narrative"],
      },
    ],
  },
  "Yeztugo (lenacapavir)": {
    headline: "Long-acting HIV prevention signals are shifting from efficacy confidence to implementation precision.",
    summary: "Field teams report strong confidence in lenacapavir prevention potential, while execution questions are clustering around persistence, follow-up cadence, and equity-sensitive delivery pathways.",
    region: "US + LATAM sentinel markets",
    metrics: [
      { label: "Signals captured", value: "18" },
      { label: "Regions aligned", value: "4" },
      { label: "Narrative shift", value: "Implementation-focused" },
      { label: "Action readiness", value: "High" },
    ],
    signals: [
      {
        title: "Patient dynamics",
        description: "Retention and re-engagement pathways are becoming the primary determinant of real-world preventive impact.",
        tags: ["MSL", "Persistence"],
      },
      {
        title: "Treatment barriers",
        description: "Operational barriers center on visit cadence, follow-up logistics, and prevention access in underserved settings.",
        tags: ["HCP", "Access"],
      },
      {
        title: "Scientific narrative",
        description: "KOLs are emphasizing implementation evidence, including resistance-monitoring strategy and breakthrough-event response.",
        tags: ["KOL", "Resistance"],
      },
    ],
    actions: [
      {
        title: "Prioritize persistence IEP synthesis",
        description: "Create an IEP memo focused on persistence endpoints, missed-dose pathways, and re-engagement protocols.",
        tags: ["IEP", "Persistence"],
      },
      {
        title: "Launch resistance surveillance brief",
        description: "Define sentinel monitoring triggers and decision thresholds for lenacapavir breakthrough and resistance signals.",
        tags: ["Medical Intelligence", "Surveillance"],
      },
      {
        title: "Frame equity implementation study",
        description: "Design evidence prompts comparing clinic, community, and mobile delivery pathways for prevention uptake.",
        tags: ["Evidence", "Equity"],
      },
    ],
    traces: [
      {
        source: "MSL prevention forum",
        quote: "The science is compelling; now teams want proof that follow-up and retention can be sustained in routine care.",
        tags: ["MSL", "High confidence"],
      },
      {
        source: "KOL implementation advisory",
        quote: "The next evidence differentiator is operational execution, including how quickly resistance signals are identified and acted on.",
        tags: ["KOL", "Implementation"],
      },
    ],
  },
}

export function MedicalIntelligenceModal({
  isOpen,
  onClose,
  therapeuticArea,
  product,
}: MedicalIntelligenceModalProps) {
  const profile = PROFILE_BY_PRODUCT[product] ?? DEFAULT_PROFILE

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl w-[94vw] max-h-[90vh] overflow-y-auto p-0 border-border/40 glass-quartz">
        <DialogTitle className="sr-only">Medical Intelligence</DialogTitle>
        <DialogDescription className="sr-only">Medical intelligence details.</DialogDescription>

        <div className="grid min-h-full grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="border-b xl:border-b-0 xl:border-r border-border/30 bg-background/60 p-8 space-y-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_24px_rgba(99,102,241,0.12)]">
              <BrainCircuit className="w-6 h-6 text-primary" />
            </div>

            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">Medical Intelligence</h2>

            <div className="rounded-lg border border-border/30 bg-card/60 p-5 space-y-4 shadow-premium-subtle">
              <div>
                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Scope</p>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{therapeuticArea}</Badge>
                  <Badge className="bg-muted/50 text-muted-foreground border-border/30 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{product}</Badge>
                  <Badge className="bg-muted/50 text-muted-foreground border-border/30 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{profile.region}</Badge>
                </div>
              </div>

              <div>
                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Signal inputs</p>
                <div className="flex flex-wrap gap-2">
                  {['MSL call notes', 'KOL feedback', 'HCP objections', 'Congress debriefs'].map((item) => (
                    <Badge key={item} className="bg-background/80 text-muted-foreground border-border/30 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border/30 bg-card/60 p-5 space-y-4 shadow-premium-subtle">
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Interpretation lenses</p>
              <div className="space-y-3">
                {[
                  { icon: Users, label: 'Patient dynamics' },
                  { icon: Stethoscope, label: 'Treatment barriers' },
                  { icon: FileText, label: 'Scientific narrative' },
                ].map((lens) => (
                  <div key={lens.label} className="flex items-center gap-3 rounded-lg border border-border/20 bg-background/60 px-4 py-3">
                    <lens.icon className="w-4 h-4 text-primary" />
                    <span className="text-[10px] font-black text-foreground uppercase tracking-widest">{lens.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <div className="p-8 md:p-10 space-y-8 bg-background/90">
            <section className="space-y-4">
              <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Field insight synthesis</Badge>
              <div className="space-y-3">
                <h3 className="text-3xl font-black text-foreground tracking-tight leading-tight">{profile.headline}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-4xl">{profile.summary}</p>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {profile.metrics.map((metric) => (
                <div key={metric.label} className="rounded-lg border border-border/30 bg-card/70 p-5 shadow-premium-subtle">
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">{metric.label}</p>
                  <p className="mt-3 text-2xl font-black text-foreground tracking-tight">{metric.value}</p>
                </div>
              ))}
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPinned className="w-4 h-4 text-primary" />
                <h4 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">Signal map</h4>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                {profile.signals.map((signal) => (
                  <article key={signal.title} className="rounded-lg border border-border/30 bg-card/70 p-6 shadow-premium-subtle space-y-4">
                    <p className="text-sm font-black text-foreground uppercase tracking-tight">{signal.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed font-bold uppercase tracking-tight opacity-80">{signal.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {signal.tags.map((tag) => (
                        <Badge key={tag} className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{tag}</Badge>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <ClipboardList className="w-4 h-4 text-primary" />
                <h4 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">Recommended actions</h4>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                {profile.actions.map((action) => (
                  <article key={action.title} className="rounded-lg border border-border/30 bg-card/70 p-6 shadow-premium-subtle space-y-4">
                    <p className="text-sm font-black text-foreground uppercase tracking-tight">{action.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed font-bold uppercase tracking-tight opacity-80">{action.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {action.tags.map((tag) => (
                        <Badge key={tag} className="bg-muted/50 text-muted-foreground border-border/30 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{tag}</Badge>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-primary" />
                <h4 className="text-xs font-black text-foreground uppercase tracking-[0.2em]">Traceable field excerpts</h4>
              </div>
              <div className="space-y-4">
                {profile.traces.map((trace) => (
                  <article key={trace.source} className="rounded-lg border border-border/30 bg-card/70 p-6 shadow-premium-subtle space-y-3">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <p className="text-sm font-black text-foreground uppercase tracking-tight">{trace.source}</p>
                      <div className="flex flex-wrap gap-2">
                        {trace.tags.map((tag) => (
                          <Badge key={tag} className="bg-muted/50 text-muted-foreground border-border/30 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">“{trace.quote}”</p>
                  </article>
                ))}
              </div>
            </section>

            <div className="flex items-center justify-end gap-3 pt-2">
                <Button variant="outline" className="text-[10px] font-black uppercase tracking-widest" onClick={onClose}>
                  Close
                </Button>
                <Button className="text-[10px] font-black uppercase tracking-widest bg-primary text-white">
                  Create intelligence brief
                </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}