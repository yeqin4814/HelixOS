# Helix OS — FAIR & Trusted Data for AI: The Three-Capability Story

**Date:** 2026-06-15
**Purpose:** A holistic story flow showing how three Helix OS capabilities — **Data Council**, **Agentic Marketplace**, and **Quality Center** — compose into one operating system for **FAIR data** (Findable, Accessible, Interoperable, Reusable) and **trusted data for AI**. Companion to [enterprise-context-layer.md](enterprise-context-layer.md), [data-council-architecture.md](data-council-architecture.md), and [data-council-triad-process.md](data-council-triad-process.md). Pairs with the three overview decks (`data-council-overview-deck.pptx`, `agentic-marketplace-overview-deck.pptx`, `quality-center-overview-deck.pptx`).

> **GTM status:** Draft capstone narrative for a buyer/executive audience (CDO, Head of Data Strategy, Head of AI/ML, RWE leads).

---

## The thesis

Enterprise AI is bottlenecked not on models but on **data the organization can trust and defend**. A model is only as good as the data behind it, and in pharma that data must be **FAIR** *and* **regulatory-grade**: findable across silos, accessible without month-long approval queues, interoperable across EHR / claims / registries, reusable for the specific question at hand — and every one of those properties has to be **auditable**.

The three capabilities are not three products. They are **three stages of a single data-trust lifecycle**, joined by one discipline: **the model proposes, deterministic domain code decides.** Every acquire/reuse call, every access grant, every quality verdict is a pure-function decision with an immutable trace — which is exactly what makes the data underneath an AI system *trusted*.

- **Data Council** decides *which* data to invest in — the strategic supply/demand layer.
- **Agentic Marketplace** turns intent into *provisioned, privacy-safe access* — the fulfillment layer.
- **Quality Center** certifies the data is *sound and fit for purpose* — the trust layer.

Together they make data **FAIR by construction** and hand AI a dataset that carries its own evidence.

---

## The story flow

```mermaid
flowchart LR
    subgraph COUNCIL["① Data Council — strategy"]
        direction TB
        C1["State the need / gap<br/>(TA × brand × use case)"]
        C2["Fuse demand × fitness × reuse × ROI<br/>buildDataStrategyBoard()"]
        C3{"Reuse or acquire?<br/>auditDataRequest()"}
        C1 --> C2 --> C3
    end

    subgraph MARKET["② Agentic Marketplace — fulfillment"]
        direction TB
        M1["Intent → fit-for-purpose match<br/>Data Concierge"]
        M2["Negotiate policy → provision<br/>Access Broker"]
        M3["Privacy-safe preview<br/>Synthetic Twin · Guardian"]
        M1 --> M2 --> M3
    end

    subgraph QUALITY["③ Quality Center — trust"]
        direction TB
        Q1["Intrinsic Quality Index<br/>(is the data sound?)"]
        Q2["Fit-for-Purpose + regulatory gate<br/>(fit for THIS use case?)"]
        Q3["Deterministic verdict<br/>pass / warn / fail · bandQualityStatus()"]
        Q1 --> Q2 --> Q3
    end

    AI["Trusted data for AI<br/>RWE · models · agents · submissions"]

    C3 -->|"acquire new"| M1
    C3 -->|"reuse existing"| Q1
    M3 --> Q1
    Q3 -->|"fit + sound + defensible"| AI
    Q3 -.->|"unfit → re-source"| C1

    classDef council fill:#1e3a5f,stroke:#38bdf8,color:#e0f2fe;
    classDef market fill:#0b3d2e,stroke:#10b981,color:#d1fae5;
    classDef quality fill:#1A2249,stroke:#8B5CF6,color:#EEF1FB;
    classDef ai fill:#3b0764,stroke:#a855f7,color:#f3e8ff;
    class C1,C2,C3 council;
    class M1,M2,M3 market;
    class Q1,Q2,Q3 quality;
    class AI ai;
```

**Read it as one motion.** A need is stated to the **Data Council**, which decides — on a fused board of demand, fitness, reuse, and ROI — whether to *reuse* data the org already holds or *acquire* something new. New acquisitions flow to the **Agentic Marketplace**, where the Concierge matches intent to assets, the Broker negotiates and provisions, and the Guardian generates a privacy-safe synthetic twin so work can start before approval clears. Reused or newly-provisioned data then passes through the **Quality Center**, which certifies it is intrinsically sound *and* fit for the specific use case, behind a regulatory hard gate. Only data that clears all three reaches the AI systems. Anything **unfit loops back** to the Council as a fresh sourcing signal — the lifecycle is closed.

---

## How the three capabilities make data FAIR

| FAIR property | What it demands | Which capability delivers it |
|---|---|---|
| **Findable** | Know what you have, what you need, and where the gaps are | **Data Council** (portfolio + unmet-need ranking) → **Marketplace** (intent-first discovery, not keyword search) |
| **Accessible** | Get cleared, queryable data without month-long queues | **Marketplace** (autonomous DUA + provisioning; synthetic twin for safe preview) |
| **Interoperable** | Data lines up across EHR / claims / registries on shared semantics | **Quality Center** (intrinsic dimensions, CDE coverage, schema/granularity) on pre-loaded ontologies (OMOP / CDISC / SNOMED) |
| **Reusable** | Use the right data for the right purpose — and know when you can't | **Data Council** (reuse interception, duplicate-spend) + **Quality Center** (fit-for-purpose *per use case*, not a global label) |

FAIR is usually treated as a metadata-cataloguing exercise. Helix makes it an **operational, agent-driven lifecycle**: findability is a ranked strategy board, accessibility is an automated grant, interoperability is a measured quality dimension, reusability is a per-use-case verdict.

---

## The thread that makes it *trusted*: the verdict boundary

Trustworthy AI requires that you can always answer **"why did this output happen?"** about the data underneath it. All three capabilities enforce the same architectural rule — **deterministic domain code is the sole decider; agents only narrate and render** — so every link in the chain is reproducible and auditable:

| Capability | The deterministic decider (the "checker") | The trust property it yields |
|---|---|---|
| **Data Council** | `auditDataRequest()` · `computeUnmetNeedIndex()` · `buildDataStrategyBoard()` | Defensible acquire/reuse/retire calls with a dollar figure |
| **Agentic Marketplace** | schema-overlap matching · policy/DUA clearing · k-anonymity ≥ 5 / differential privacy | Auditable access grants; privacy-safe-by-default |
| **Quality Center** | `calculateIntrinsicIndex()` · `calculateFitScore()` + regulatory gate · `bandQualityStatus()` | A pass/warn/fail verdict that carries its own evidence |

Because the decision sits in a pure function with an immutable trace — never in model prose — the data feeding an RWE submission, a downstream model, or an autonomous agent is **trusted by construction, not by assertion.** That is the precondition for putting AI into a regulated workflow at all.

---

## The one-line capstone

*Data Council decides what data is worth trusting, the Agentic Marketplace makes it accessible without losing control, and the Quality Center certifies it's sound and fit — together turning a pile of siloed data into FAIR, auditable, AI-ready evidence.*

---

## Where this fits

- Strategy layer detail → [data-council-architecture.md](data-council-architecture.md), [data-council-triad-process.md](data-council-triad-process.md)
- Category positioning vs. the Enterprise Context Layer → [enterprise-context-layer.md](enterprise-context-layer.md)
- Per-capability decks → `data-council-overview-deck.pptx`, `agentic-marketplace-overview-deck.pptx`, `quality-center-overview-deck.pptx`

> Rendering: Mermaid — renders inline in VS Code's Markdown preview and on GitHub. No build step required.
