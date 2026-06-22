# Data Council — Three-Layer Architecture

**Date:** 2026-06-15
**Purpose:** Show how the Data Council is built as three stacked layers — a **Context layer** that agentically sources and aggregates signal, an **Intelligence layer** that weights and decides, and an **Agentic Interface layer** that renders a generative-UI data-portfolio-strategy workspace. Companion to the process view in [data-council-triad-process.md](data-council-triad-process.md) and the positioning analysis in [enterprise-context-layer.md](enterprise-context-layer.md).

> **GTM status:** Draft collateral. Grounded in shipped, tested code (the C1–C4 + fusion + streaming slices, 108/108 unit green). Every box below names a real module — see the [Layer-to-code map](#layer-to-code-map).

The load-bearing architectural rule: **the verdict boundary runs between the Intelligence and Interface layers.** Deterministic domain code computes every score, band, and decision; the agent and UI above it only narrate and render. That is what makes a six-figure buy/reuse/retire call auditable.

---

## The architecture

```mermaid
flowchart TB
    subgraph IFACE["③ Agentic Interface Layer — generative-UI data portfolio strategy workspace"]
        direction TB
        LAUNCH["Intent launcher · app/data-council/page.tsx<br/>free-text textarea + sub-agent cards"]
        ROUTER["routeDataCouncilFamily() · classifyPortfolioIntent()<br/>pure keyword routing — no LLM in the decision path"]
        ORCH["PortfolioStrategyOrchestrator.processStream()<br/>classify ▸ dispatch ▸ narrate (never decides)"]
        STREAM["SSE phase stream → agent panel<br/>intake ▸ classifying ▸ evaluating ▸ synthesizing ▸ complete"]
        COCKPIT["Strategy Cockpit · StrategyCockpitPreview / StrategyInspector<br/>KPI header · band filters · register + inspector gauges"]
        LAUNCH --> ROUTER --> ORCH --> STREAM --> COCKPIT
    end

    VB{{"VERDICT BOUNDARY<br/>engines decide · agent + UI only narrate/render"}}

    subgraph INTEL["② Intelligence Layer — weighting algorithm + decision framework (pure, deterministic, tested)"]
        direction TB
        UNI["Weighting algorithm · computeUnmetNeedIndex()<br/><b>UNI = demand × (tierWeight / 3) × (1 − gated FFP)</b><br/>applyFfpThreshold(0.60) · strategicWeightForTier"]
        BANDS["Decision framework · bandUnmetNeed()<br/>CRITICAL ▸ TEMPORAL ▸ OPTIMIZE ▸ WATCHLIST"]
        AUDIT["auditDataRequest() → intercept / proceed + $ savings"]
        FFPV["calculateFitScore() → FIT / CONDITIONAL / UNFIT"]
        FUSE["buildDataStrategyBoard() · fusion read-model<br/>joins UNI + audit + ROI per need · KPIs by counting (no new scoring)"]
        UNI --> BANDS
        BANDS --> FUSE
        AUDIT --> FUSE
        FFPV --> FUSE
    end

    subgraph CTX["① Context Layer — agentic sourcing + aggregation at TA / brand / use-case level"]
        direction LR
        FFP["Fit-for-Purpose signal<br/>/quality calculateFitScore (delegated)<br/>per TA × use case"]
        USAGE["Current usage + value<br/>license-ledger utilization · summarizeRoi()<br/>loadLicenseLedger (live DB)"]
        FEEDBACK["User feedback / demand<br/>TA_REQUEST_LEDGER → computeDemandScore()<br/>volume × urgency × cross-fn, 90-day window"]
        NEEDS["Identified + forecasted needs<br/>PIPELINE_MILESTONES · INTERNAL_COVERAGE · PORTFOLIO_TIERS<br/>threshold-failure · cross-brand · foresight feeds"]
    end

    CTX -->|"aggregated signal per need"| INTEL
    INTEL --> VB
    VB --> IFACE

    classDef ctx fill:#0b3d2e,stroke:#10b981,color:#d1fae5;
    classDef intel fill:#1e3a5f,stroke:#38bdf8,color:#e0f2fe;
    classDef iface fill:#3b0764,stroke:#a855f7,color:#f3e8ff;
    classDef boundary fill:#422006,stroke:#f59e0b,color:#fef3c7;
    class FFP,USAGE,FEEDBACK,NEEDS ctx;
    class UNI,BANDS,AUDIT,FFPV,FUSE intel;
    class LAUNCH,ROUTER,ORCH,STREAM,COCKPIT iface;
    class VB boundary;
```

---

## How to read it (bottom-up)

### ① Context layer — *sense*
Agentically sources and aggregates four signal streams, all keyed to the **TA × brand × use-case** grain so they can be joined:

| Signal | What it captures | Where it comes from |
|---|---|---|
| **Fit-for-Purpose (FFP)** | Is the internal asset usable for *this* use case? | `/quality` `calculateFitScore`, delegated via `assessFfpGap` — no second scorer |
| **Current usage + value** | Are we actually using what we license, and what's it worth? | license-ledger `utilization` + `summarizeRoi` over `loadLicenseLedger` (live DB) |
| **User feedback / demand** | Who is asking for what, how often, how urgently? | `TA_REQUEST_LEDGER` → `computeDemandScore` (volume × urgency × cross-functional breadth, rolling 90 days) |
| **Identified + forecasted needs** | Where are the gaps now, and where will they be? | `PIPELINE_MILESTONES` (forecast), `INTERNAL_COVERAGE`, `PORTFOLIO_TIERS`, plus the threshold-failure / cross-brand / foresight feeds in `analyzeTaCoverage` |

### ② Intelligence layer — *decide*
The deterministic core. A single **weighting algorithm** ranks every need and a **decision framework** classifies it:

- **Weighting** — `computeUnmetNeedIndex` = `demand × (tierWeight / 3) × (1 − availability)`, where `applyFfpThreshold(0.60)` collapses any sub-60% FFP asset to zero availability (a failing asset *spikes* the gap). Named constants, never magic numbers.
- **Decision framework** — `bandUnmetNeed` assigns **CRITICAL / TEMPORAL / OPTIMIZE / WATCHLIST**; `auditDataRequest` returns **intercept / proceed** with avoidable-spend dollars; FFP returns **FIT / CONDITIONAL / UNFIT**.
- **Fusion** — `buildDataStrategyBoard` joins UNI + audit + ROI per need and derives portfolio KPIs by *counting*. It adds no new scoring; it carries each engine's verdict forward, drift-guarded.

### ③ Agentic interface layer — *act*
The generative-UI workspace. A free-text intent is classified by pure keyword routing (no LLM in the decision), dispatched by `processStream`, streamed phase-by-phase over SSE, and rendered as the Strategy Cockpit (KPI header, band filters, register + inspector gauges). **The agent narrates the verdict; it never invents it.**

---

## Layer-to-code map

| Layer | Primary modules |
|---|---|
| ③ Interface | `app/data-council/page.tsx`, `lib/agents/data-council/portfolio-orchestrator.ts`, `portfolio-sub-agents.ts`, `stream-contract.ts`, `components/features/data-council/tool-previews.tsx`, `data-council-agent-panel.tsx`, `app/api/data-council/agent/route.ts` |
| **Verdict boundary** | enforced by construction — Interface modules call Intelligence functions and render outputs verbatim; they hold no scoring logic |
| ② Intelligence | `lib/domain/partnerships/unmet-need-index.ts`, `ta-coverage.ts`, `portfolio-auditor.ts`, `roi-ledger.ts`, `data-strategy.ts`, `data-strategy-bindings.ts`; FFP delegates to `lib/domain/quality/fit-score-service.ts` |
| ① Context | `lib/domain/partnerships/ta-coverage-seed.ts` (request ledger, pipeline milestones, coverage, tiers), `lib/services/partnership/license-ledger.ts` (`loadLicenseLedger`), `/quality` fit scoring |

> Rendering: Mermaid — renders inline in VS Code's Markdown preview and on GitHub. No build step required.
