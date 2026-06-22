# Data Council — Portfolio Strategy Triad (Process Diagram)

**Date:** 2026-06-15
**Purpose:** Showcase the Data Council's agentic "triad" approach — how a single stated intent is routed to one of three specialized sub-agents, each backed by a **deterministic verdict engine**, then fused into the Data Strategy Cockpit. Use in GTM/positioning materials alongside [enterprise-context-layer.md](enterprise-context-layer.md). For the layered (Context / Intelligence / Interface) view of the same system, see [data-council-architecture.md](data-council-architecture.md).

The load-bearing idea: **the model proposes, deterministic domain code decides.** Every grant/score/intercept/rank is a pure-function verdict with an immutable trace — the agent only narrates it. This is the property the Enterprise Context Layer category is sold on, and Helix ships it.

> **GTM status:** Draft collateral. The narrative below is written for a buyer/executive audience (CDO, Head of Data Strategy, RWD/RWE leads). Engineers can skip to [The flow](#the-flow).

---

## The narrative

### What it is

The **Data Council** is Helix OS's agentic command surface for **data portfolio strategy** — the decisions a Chief Data Officer's office makes every week about *which external data to buy, reuse, retire, or commission*. Instead of routing those decisions through spreadsheets, procurement tickets, and tribal knowledge, the buyer states an intent in plain language ("are we about to buy oncology data we already license?", "is our cardiovascular claims data fit for a safety study?", "where are our biggest unmet data gaps?") and the Data Council answers with a **defensible verdict, the dollar figure behind it, and an immutable audit trail.**

It does this through a **triad of specialized sub-agents**, each owning one strategic question, plus a **Data Strategy Cockpit** that fuses all three into a single ranked board:

| Sub-agent | The question it owns | The verdict it returns |
|---|---|---|
| **Portfolio Auditor** ("Thrift") | *Are we about to pay for data we already own?* | `intercept` / `proceed` + avoidable spend ($) |
| **FFP Intake** ("Quality") | *Is this dataset fit for **this** use case?* | `FIT` / `CONDITIONAL` / `UNFIT` + gap drivers |
| **TA Alignment** ("Foresight") | *Where are our most urgent data gaps?* | Ranked Unmet-Need board by therapeutic area |

### Why it matters

Large pharma spends **hundreds of millions annually** on external data (EHR, claims, registries, genomics, CRM). That spend is governed almost entirely by **human judgment that doesn't compose**: the oncology team licenses a claims feed the cardiovascular team already holds; a $400k dataset is bought for a study it's structurally `UNFIT` for; the biggest *unserved* therapeutic gap goes unfunded because no one ranked it against the rest of the portfolio. The cost isn't only the duplicated invoice — it's the **decisions made without a defensible, auditable basis**, which is exactly what regulators, finance, and the board increasingly demand.

Generic "AI copilots" make this *worse*, not better: an LLM that *improvises* a buy/reuse recommendation is unauditable and untrustworthy for a six-figure procurement decision. The market (see [enterprise-context-layer.md](enterprise-context-layer.md)) is converging on a different bar: AI that can always answer **"why did this output happen?"** with a deterministic, reproducible trace.

### How it works

The Data Council enforces a strict **verdict boundary**: **the language model proposes and narrates, but deterministic domain code is the sole decider.**

1. **Intent in, no LLM in the routing.** A free-text query is classified by pure keyword functions (`routeDataCouncilFamily` → `classifyPortfolioIntent`) into exactly one triad lane. No model call decides *what kind of question* this is.
2. **A pure engine renders the verdict.** Each lane calls a tested, deterministic function — `auditDataRequest` (schema-overlap interception), `/quality`'s `calculateFitScore` (**reused**, not re-built), `analyzeTaCoverage` + the Unmet-Need Index. The verdict, score, and dollar figure are *computed*, never generated.
3. **The Cockpit fuses, it doesn't re-score.** `buildDataStrategyBoard` carries each engine's output forward per unmet need (demand × fitness × reuse × ROI), drift-guarded so the fused view can never contradict its source verdicts.
4. **The agent narrates the decision** and streams it phase-by-phase to the launcher (intake → classifying → evaluating → synthesizing → complete). It explains the verdict; it never invents it.

Every verdict is backed by a pure function and an immutable audit event — so an auditor, a finance reviewer, or the next analyst can always reconstruct exactly *why* the system said "intercept this $400k purchase."

### Business impact

| Lever | Mechanism | Outcome |
|---|---|---|
| **Avoided duplicate spend** | Portfolio Auditor intercepts purchases that overlap existing licenses (≥ 0.80 schema match) before procurement | Direct, line-item-traceable cost avoidance on six-figure buys |
| **Fewer failed studies** | FFP Intake blocks `UNFIT` data *before* it enters a study, with the gap drivers spelled out | Less rework, fewer protocol amendments, faster time-to-evidence |
| **Smarter portfolio investment** | TA Alignment ranks unmet needs so budget flows to the highest-leverage gap, not the loudest team | Capital allocated to strategic foresight, not internal politics |
| **Audit-ready by construction** | Verdict boundary means every decision is a reproducible function + immutable trace | Defensible to regulators, finance, and the board with zero extra documentation effort |
| **One operating surface** | The Cockpit fuses thrift + quality + foresight + ROI into a single ranked board | The CDO office runs portfolio strategy from one screen instead of four disconnected processes |

**The one-line pitch:** *Data Council turns external-data strategy from spreadsheet guesswork into an auditable, agent-narrated decision engine — so every buy, reuse, and retire call carries a dollar figure and a defensible reason.*

---

## The flow

```mermaid
flowchart TB
    INTENT["Stated intent — Data Council launcher textarea<br/>e.g. 'open the data strategy board' / 'is our oncology data fit for purpose?'"]

    INTENT --> ROUTE{"routeDataCouncilFamily()<br/>pure keyword classifier · no LLM"}
    ROUTE -->|alliance| ALLIANCE["Alliance Orchestrator<br/>vendor partnership scoring / outreach"]
    ROUTE -->|portfolio| CLASSIFY{"classifyPortfolioIntent()<br/>precedence: audit ▸ ffp ▸ ta ▸ strategy"}

    CLASSIFY -->|audit| AUDIT
    CLASSIFY -->|ffp| FFP
    CLASSIFY -->|ta| TA
    CLASSIFY -->|strategy| FUSE

    subgraph TRIAD["Portfolio Strategy Triad — one sub-agent per question"]
        direction LR
        AUDIT["Portfolio Auditor · 'Thrift'<br/>duplicate-spend interception"]
        FFP["FFP Intake · 'Quality'<br/>fit-for-purpose, delegated"]
        TA["TA Alignment · 'Foresight'<br/>ranked unmet-need board"]
    end

    AUDIT --> AUDITENG["auditDataRequest()<br/><b>intercept / proceed</b> + $ savings"]
    FFP --> FFPENG["/quality calculateFitScore()<br/><b>FIT / CONDITIONAL / UNFIT</b>"]
    TA --> TAENG["analyzeTaCoverage()<br/><b>Unmet Need Index</b> ranking + 3 feeds"]
    ROI["ROI Ledger (view)<br/>summarizeRoi()"] -.-> FUSE

    AUDITENG --> VB
    FFPENG --> VB
    TAENG --> VB

    subgraph VB["Verdict boundary — deterministic domain code is the sole decider"]
        FUSE["Data Strategy Cockpit<br/>buildDataStrategyBoard()<br/>fuses demand × fitness × reuse × ROI per unmet need"]
    end

    FUSE --> NARRATE["Orchestrator narrates the decision<br/>(never invents it)"]
    NARRATE --> STREAM["Streamed phases over SSE<br/>intake ▸ classifying ▸ evaluating ▸ synthesizing ▸ complete<br/>→ agent panel / launcher"]

    classDef engine fill:#0b3d2e,stroke:#10b981,color:#d1fae5;
    classDef agent fill:#1e293b,stroke:#38bdf8,color:#e2e8f0;
    classDef boundary fill:#3b0764,stroke:#a855f7,color:#f3e8ff;
    classDef route fill:#422006,stroke:#f59e0b,color:#fef3c7;
    class AUDITENG,FFPENG,TAENG,FUSE,ROI engine;
    class AUDIT,FFP,TA,ALLIANCE,NARRATE,STREAM agent;
    class ROUTE,CLASSIFY route;
```

---

## The triad, in one line each

| Sub-agent | Question it answers | Deterministic engine (the decider) | Output |
|---|---|---|---|
| **Portfolio Auditor** ("Thrift") | "Are we about to buy data we already own?" | `auditDataRequest()` — schema-fingerprint overlap ≥ 0.80 against the license ledger | `intercept` / `proceed` + avoidable $ spend |
| **FFP Intake** ("Quality") | "Is this data fit for *this* use case?" | `/quality` `calculateFitScore()` — **delegated**, not re-implemented | `FIT` / `CONDITIONAL` / `UNFIT` + gap drivers |
| **TA Alignment** ("Foresight") | "Where are our biggest data gaps?" | `analyzeTaCoverage()` — Unmet Need Index = demand × strategic weight × (1 − FFP availability) | Ranked board + threshold-failure / cross-brand / foresight feeds |

The fourth surface, the **Data Strategy Cockpit** (`buildDataStrategyBoard()`), is a *pure read-model* that fuses all three verdicts + ROI per unmet need — it adds **no new scoring**, it only carries each engine's output forward (drift-guarded). The streamed Data Strategy agent runs this board against the **live license ledger**.

---

## Why this is the differentiator

1. **Composability over cloning.** FFP Intake reuses `/quality`'s scorer rather than building a second one — the "thrift" principle the product preaches, applied to its own code.
2. **Verdict boundary = auditability.** Each engine is a pure, testable function (88+ unit tests across the triad). An auditor can always answer *why* an AI output happened — a function + an immutable audit event, not model improvisation.
3. **Open by extension (OCP).** Adding a sub-agent is one registry descriptor — the `PORTFOLIO_SUB_AGENTS` array drives the classifier, the launcher cards, the LLM intent-router, and the preview surfaces from a single source of truth.

---

## Source map (for engineers)

- Routing: `lib/agents/data-council/portfolio-demo-scenarios.ts` (`routeDataCouncilFamily`), `lib/agents/data-council/portfolio-sub-agents.ts` (`classifyPortfolioIntent`, the registry)
- Orchestrator: `lib/agents/data-council/portfolio-orchestrator.ts` (`processStream` → `streamPortfolioAudit` / `streamFfpIntake` / `streamTaCoverage` / `streamDataStrategy`)
- Verdict engines: `lib/domain/partnerships/portfolio-auditor.ts`, `ta-coverage.ts`, `unmet-need-index.ts`, `roi-ledger.ts`, `data-strategy.ts`; FFP delegates to `lib/domain/quality/fit-score-service.ts`
- Streaming contract: `lib/agents/data-council/stream-contract.ts`; route `app/api/data-council/agent/route.ts`; launcher `app/data-council/page.tsx`

> Rendering: this is a Mermaid diagram — it renders inline in VS Code's Markdown preview and on GitHub. No build step required.
