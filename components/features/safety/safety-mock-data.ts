export type SafetySignalStatus = "candidate" | "in_review" | "monitor" | "confirmed" | "closed"

export interface SafetySignalRecord {
  id: string
  product: string
  event: string
  status: SafetySignalStatus
  assignee: string
  sourceVersion: string
  sourcePeriod: string
  priority: "critical" | "high" | "medium"
  disproportionalityLabel: string
  disproportionalityValue: string
  literatureCount: number
  lastRefresh: string
  summary: string
  rationale?: string
  evidence: Array<{
    id: string
    kind: "faers" | "literature" | "internal"
    title: string
    detail: string
    provenance: string
    confidence: "high" | "medium" | "low"
  }>
  timeline: Array<{
    id: string
    actor: string
    action: string
    timestamp: string
    note: string
  }>
}

export const safetySignals: SafetySignalRecord[] = [
  {
    id: "SIG-2418",
    product: "Helixonib",
    event: "Interstitial Lung Disease",
    status: "in_review",
    assignee: "Dr. Lin",
    sourceVersion: "FAERS-2026-Q2-v3",
    sourcePeriod: "2026 Q2",
    priority: "critical",
    disproportionalityLabel: "PRR",
    disproportionalityValue: "3.42",
    literatureCount: 6,
    lastRefresh: "4h ago",
    summary:
      "Disproportionality crossed the current threshold after the latest FAERS refresh. Literature hits suggest a small but coherent cluster of pulmonary toxicity findings that warrant first-pass medical review.",
    rationale:
      "Needs medical safety review before escalation because signal strength increased across two refresh cycles.",
    evidence: [
      {
        id: "EV-110",
        kind: "faers",
        title: "FAERS case cluster: pulmonary toxicity",
        detail: "18 serious reports in the latest linked version, 6 medically confirmed narratives.",
        provenance: "Source version FAERS-2026-Q2-v3 / import 2026-05-04T03:18Z",
        confidence: "high",
      },
      {
        id: "PMID-40121988",
        kind: "literature",
        title: "Case series of ILD associated with targeted oncology agents",
        detail: "Case series references a pattern aligned with the monitored event taxonomy.",
        provenance: "PubMed monitor / Helixonib + interstitial lung disease",
        confidence: "medium",
      },
      {
        id: "INT-12",
        kind: "internal",
        title: "Pilot customer escalation notes",
        detail: "Read-only pilot dataset flagged the same event family for active monitoring.",
        provenance: "Customer pilot feed / read-only import / 2026-05-03",
        confidence: "medium",
      },
    ],
    timeline: [
      {
        id: "TL-1",
        actor: "Import Worker",
        action: "Version completed",
        timestamp: "2026-05-04 03:18 UTC",
        note: "FAERS refresh completed and candidate queue regenerated.",
      },
      {
        id: "TL-2",
        actor: "Safety Agent",
        action: "Candidate created",
        timestamp: "2026-05-04 03:26 UTC",
        note: "Threshold rule PRR > 2.5 with minimum case count met.",
      },
      {
        id: "TL-3",
        actor: "Dr. Lin",
        action: "Moved to in_review",
        timestamp: "2026-05-04 09:14 UTC",
        note: "Reviewer accepted the signal for first-pass evaluation.",
      },
    ],
  },
  {
    id: "SIG-2426",
    product: "Cortegra",
    event: "Hepatotoxicity",
    status: "candidate",
    assignee: "Unassigned",
    sourceVersion: "FAERS-2026-Q2-v3",
    sourcePeriod: "2026 Q2",
    priority: "high",
    disproportionalityLabel: "ROR",
    disproportionalityValue: "2.76",
    literatureCount: 3,
    lastRefresh: "4h ago",
    summary:
      "Fresh candidate generated from the latest import. Evidence is promising but not yet curated enough for closure or escalation.",
    evidence: [
      {
        id: "EV-211",
        kind: "faers",
        title: "New hepatic event concentration",
        detail: "9 serious cases exceeded alert baseline after de-duplication.",
        provenance: "FAERS-2026-Q2-v3 / candidate scoring pass 2",
        confidence: "high",
      },
      {
        id: "PMID-40111820",
        kind: "literature",
        title: "Drug induced liver injury review",
        detail: "Mechanistic relevance is plausible but direct product attribution is weak.",
        provenance: "PubMed monitor / Cortegra + hepatotoxicity",
        confidence: "low",
      },
    ],
    timeline: [
      {
        id: "TL-4",
        actor: "Import Worker",
        action: "Version completed",
        timestamp: "2026-05-04 03:18 UTC",
        note: "Refresh completed without operator-visible errors.",
      },
      {
        id: "TL-5",
        actor: "Safety Agent",
        action: "Candidate created",
        timestamp: "2026-05-04 03:31 UTC",
        note: "ROR rule crossed configured threshold for monitored product-event pair.",
      },
    ],
  },
  {
    id: "SIG-2389",
    product: "Novera",
    event: "Cardiac Arrhythmia",
    status: "monitor",
    assignee: "Dr. Harper",
    sourceVersion: "FAERS-2026-Q1-v5",
    sourcePeriod: "2026 Q1",
    priority: "medium",
    disproportionalityLabel: "PRR",
    disproportionalityValue: "2.08",
    literatureCount: 2,
    lastRefresh: "2d ago",
    summary:
      "Historical signal remains under watch. Current evidence is stable and does not yet justify confirmation, but repeat refreshes should continue to be tracked.",
    rationale:
      "Monitor status retained pending another refresh cycle and targeted literature review.",
    evidence: [
      {
        id: "EV-099",
        kind: "faers",
        title: "Stable arrhythmia trend",
        detail: "Counts remain elevated but have not materially accelerated in the latest window.",
        provenance: "FAERS-2026-Q1-v5 / trend panel",
        confidence: "medium",
      },
      {
        id: "PMID-39871103",
        kind: "literature",
        title: "Signal overview for cardio events in class analogs",
        detail: "Class-wide pattern exists; direct evidence for Novera remains mixed.",
        provenance: "PubMed monitor / Novera + arrhythmia",
        confidence: "medium",
      },
    ],
    timeline: [
      {
        id: "TL-6",
        actor: "Dr. Harper",
        action: "Moved to monitor",
        timestamp: "2026-04-29 16:05 UTC",
        note: "Reviewer rationale captured with follow-up refresh requirement.",
      },
      {
        id: "TL-7",
        actor: "Export Service",
        action: "Summary exported",
        timestamp: "2026-04-29 16:44 UTC",
        note: "PDF packet shared for internal governance review.",
      },
    ],
  },
]
