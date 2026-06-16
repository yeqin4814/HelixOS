# Invention Disclosures — P1–P3 (Helix OS application-layer moat)

**Date:** 2026-06-15
**Status:** CONFIDENTIAL — pre-filing draft. Do NOT publicly disclose the methods
below (no demos, blogs, talks, or papers) until provisional applications are on
file. Public disclosure starts the US 1-year grace clock and can bar foreign
filing entirely.
**Parent doc:** [`2026-06-15-application-layer-moat-thesis-design.md`](./2026-06-15-application-layer-moat-thesis-design.md)
**Purpose:** Attorney-ready invention disclosures for the three strongest §101
candidates (P1, P2, P3). Each follows a standard disclosure template:
*Field · Problem · Prior approaches & limits · The invention · Independent claim
sketch · Dependent claims · Technical effect (§101 hook) · Embodiment / evidence
of reduction to practice · Design-arounds to pre-empt · Prior-art search seeds.*

> **Claim sketches are engineering drafts, not legal claims.** An attorney must
> redraft for patentability and scope. Keep the specific numeric constants
> (weights, 0.80, 0.60) as candidate **trade secrets** — claim the *method shape*
> so the constants remain tunable and protectable.

---

## P1 — Deterministic schema-fingerprint duplicate-spend interception

**Maps to bet:** B2 (Regulated Decision Kernel).
**§101 strength:** Strong (concrete algorithm over a technical data structure;
solves a technical problem — automated, reproducible reuse detection across
heterogeneous license records).

### Field
Automated governance of enterprise data-asset acquisition; detecting when a
requested external dataset is already covered by an internally licensed asset.

### Problem
A pharma data buyer requests an external dataset. Somewhere in the enterprise a
licensed asset may already cover that need — but the catalogs are fragmented and
the "does this existing license cover this request" judgment is manual,
inconsistent, and non-reproducible. Naive string/tag matching misses semantic
coverage (e.g., a broad cardiovascular+renal claims license covering a narrower
CV request) and ignores whether the license's *rights* even permit reuse.

### Prior approaches and their limits
- **Catalog keyword/tag search** (Collibra/Alation): lexical, not coverage-aware;
  no rights gate; no deterministic verdict.
- **Embedding similarity**: non-deterministic, not auditable/reproducible, and
  conflates "similar" with "covers" (directionality lost).
- **Manual procurement review**: slow, inconsistent, unauditable.

### The invention
A method that represents each data need and each licensed asset as a structured
**schema fingerprint** `{patientCount, longitudinalDepthMonths, conditionCodes[],
modalities[]}`, computes a **deterministic directional-coverage score** of the
request by a candidate via a weighted blend of per-dimension coverages, and emits
an **intercept/proceed verdict** only when the score crosses a threshold **AND** a
**cross-use-rights gate** confirms the candidate license is shareable.

Key technical specifics (reduction to practice exists — see Embodiment):
1. **Directional set coverage** for categorical dimensions: `|request ∩ candidate|
   / |request|` (coverage of the *request* by the candidate — asymmetric; a broad
   candidate covering a narrow request scores high, not vice-versa). Empty request
   dimension = vacuously covered (1).
2. **Directional magnitude coverage** for numeric dimensions
   (patient count, longitudinal depth): `min(candidate/request, 1)` — excess
   supply adds no credit; under-supply is penalized proportionally.
3. **Weighted blend** with weights summing to 1.0, dominated by *kind-of-data*
   dimensions: condition 0.4, modality 0.3, scale 0.15, depth 0.15.
4. **Threshold verdict**: a candidate is a reuse candidate iff blended score ≥ a
   reuse-overlap threshold (inclusive).
5. **Rights gate**: only a license whose cross-use-rights = shareable
   ("cross-functional") may trigger an *interception*; a high-overlap but
   non-shareable license is surfaced as a distinct **rights-blocked finding**
   (actionable: renegotiate) but cannot intercept.
6. **Determinism**: identical inputs always yield identical verdict + score
   (pure function) — making the decision reproducible and auditable, unlike
   embedding similarity.

### Independent claim sketch (method)
A computer-implemented method comprising:
- (a) receiving a data-acquisition request and a plurality of license records,
  each represented by a structured fingerprint having at least one categorical
  dimension and at least one magnitude dimension;
- (b) for each license record, computing a **directional categorical coverage**
  as the fraction of the request's categorical members present in the candidate,
  and a **directional magnitude coverage** as the candidate magnitude divided by
  the request magnitude, capped at unity;
- (c) computing a **blended coverage score** as a weighted sum of the
  per-dimension coverages with predetermined weights summing to one;
- (d) selecting candidate license records whose blended coverage score satisfies
  a predetermined threshold;
- (e) **gating** the selected candidates by a cross-use-rights attribute such
  that only records bearing a shareable-rights value are eligible to trigger an
  interception; and
- (f) emitting a deterministic verdict that **intercepts** the request against the
  highest-scoring eligible candidate, or otherwise **proceeds**, the same inputs
  always yielding the same verdict.

### Dependent claims (sketch)
- Categorical dimensions comprise condition codes (e.g., ICD/OMOP concept codes)
  and data modalities; magnitude dimensions comprise patient count and
  longitudinal depth.
- Weights are condition-dominant (categorical weight > magnitude weight).
- Non-shareable high-overlap candidates are emitted as a separate rights-blocked
  finding with a renegotiation recommendation.
- The estimated avoidable spend equals the request's quoted cost when intercepting.
- Fingerprints are normalized (trim/upper-case/dedupe) before set operations.

### Technical effect (§101 hook)
Transforms an unstructured, non-reproducible "is this already covered" judgment
into a **deterministic, auditable computation over structured fingerprints**,
with a rights constraint mechanically enforced — improving the reliability and
auditability of an automated data-governance system. The asymmetry
(directional coverage) and the rights gate are non-generic technical features.

### Embodiment / reduction to practice
- `lib/domain/partnerships/schema-fingerprint.ts` — `computeReuseOverlap`,
  `OVERLAP_WEIGHTS` (0.4/0.3/0.15/0.15), `REUSE_OVERLAP_THRESHOLD = 0.8`,
  `isReuseCandidate`, directional `setCoverage` / `magnitudeCoverage`.
- `lib/domain/partnerships/portfolio-auditor.ts` — `auditDataRequest` (rights
  gate + highest-overlap selection + intercept/proceed verdict + rights-blocked
  finding).
- Unit tests assert the exact threshold boundary (0.80 intercept / 0.77 proceed)
  and the rights gate — evidence of working, reproducible reduction to practice.

### Design-arounds to pre-empt (claim broadly enough to cover)
- Using Jaccard/symmetric similarity instead of directional coverage → claim
  "coverage of the request by the candidate" generically (asymmetry is the point).
- Moving the rights gate before vs after scoring → claim the *combination* of
  coverage-threshold AND rights-gate regardless of order.
- Different fingerprint dimensions → claim "at least one categorical and at least
  one magnitude dimension," not the specific four.

### Prior-art search seeds
data asset reuse detection; dataset coverage scoring; license compliance gating;
schema fingerprint matching; directional set coverage; duplicate procurement
detection; data catalog deduplication.

---

## P2 — Provenance-constrained generative output (the "verdict boundary")

**Maps to bet:** B1 (Reproducible Decision Records).
**§101 strength:** Strong (a specific technical method for constraining a
non-deterministic system to produce reproducible, auditable decisions — a
concrete improvement to computer-system reliability/auditability).

### Field
Regulated/agentic AI systems where a generative model participates in a decision
that must be reproducible and auditable (e.g., FDA/EMA-facing pharma workflows).

### Problem
LLM output is non-deterministic and non-reproducible. In a regulated workflow you
cannot defend a decision whose rationale was generated probabilistically and may
differ on re-run. But you still want the model's fluency/synthesis. The technical
problem: **how to use a generative model in a decision pipeline while guaranteeing
the *decision* is deterministic, reproducible, and auditable** — and detect/reject
any case where the model's narrative contradicts the deterministic decision.

### Prior approaches and their limits
- **LLM-as-decider** (prompt → model emits the decision): non-reproducible,
  unauditable, hallucination-prone; unacceptable in GxP.
- **Post-hoc explanation**: explanation generated *after* a separate decision but
  with no mechanical check that the explanation matches the decision — can drift.
- **Guardrails / output filters**: block unsafe content but do not bind the
  narrative to a *specific deterministic verdict* nor produce a replayable record.

### The invention
A method ("verdict boundary") in which: (a) a **deterministic decision engine**
computes the verdict from structured, assembled context; (b) a generative model
produces only **narration/framing** of that verdict; (c) the narration is
**validated against the verdict and rejected/regenerated if it deviates**; and
(d) the system emits a **signed, replayable Reproducible Decision Record (RDR)**
binding together `{assembled context + provenance, deterministic verdict, model
narration, decision-policy version}`, such that re-executing the engine on the
recorded context + policy version reproduces the identical verdict.

Key technical specifics:
1. The verdict is computed **only** by the deterministic engine; the model is
   structurally forbidden from setting/altering it (architectural separation, not
   prompt instruction).
2. A **deviation check** compares model narration to the verdict (e.g., the
   recommendation keyed off the engine's verdict field, not parsed from prose);
   on mismatch the narration is rejected/regenerated — the verdict never changes.
3. The **RDR** is content-addressed/signed and carries the **policy version**, so
   replay is exact and tamper-evident; the record is the audit artifact.
4. **Reproducibility guarantee**: replaying the engine on the recorded context +
   policy version yields the byte-identical verdict (engine is pure/versioned).

### Independent claim sketch (method)
A computer-implemented method for producing an auditable decision in a system that
includes a generative language model, comprising:
- (a) assembling structured context from a plurality of source systems together
  with **provenance metadata** identifying each context element's origin;
- (b) computing a **deterministic verdict** from the assembled context using a
  versioned decision engine, independent of the language model;
- (c) generating, with the language model, a **natural-language narration** of the
  verdict;
- (d) **validating** the narration against the verdict and, upon detecting a
  deviation, rejecting or regenerating the narration **without altering the
  verdict**;
- (e) emitting a **signed decision record** binding the assembled context and its
  provenance, the verdict, the narration, and a decision-policy version; and
- (f) wherein **re-executing the versioned decision engine on the recorded context
  and policy version reproduces the identical verdict**.

### Dependent claims (sketch)
- The deviation check compares a structured field of the verdict against a derived
  attribute of the narration rather than parsing free text.
- The decision record is content-addressed and cryptographically signed
  (tamper-evident).
- The record includes the engine/policy version sufficient for exact replay.
- Multiple decisions are linked into an append-only ledger keyed by a context
  fingerprint (bridges to P4).
- The decision engine is one of: a reuse-overlap auditor, a fitness-for-purpose
  gate, an unmet-need-index ranker, or a signal-deduplication engine.

### Technical effect (§101 hook)
Converts a non-deterministic AI component into a **reproducible, auditable
decision system** with a mechanical narrative-to-verdict consistency check and a
replayable signed record — a concrete improvement to the reliability and
auditability of computer-implemented decision-making (not "apply AI to pharma").

### Embodiment / reduction to practice
- Verdict-boundary discipline implemented across
  `lib/agents/data-council/portfolio-orchestrator.ts`: deterministic engines
  decide (`auditDataRequest`, `assessFfpGap`, `analyzeTaCoverage`,
  `buildDataStrategyBoard`); `narrate*` functions only render and never recompute
  ("Verdict boundary: the board decides; `narrateStrategy` only renders").
- Disposition/audit ledgers (`strategy_dispositions`, `audit_request_decisions`)
  persist decisions with timestamps — the seed of the signed RDR ledger.
- The RDR signing + replay-guarantee + deviation-check are the **net-new** build
  (bet B1) on top of this proven separation.

### Design-arounds to pre-empt
- "We let the model decide but check it after" → claim the **architectural
  separation** (engine computes verdict; model cannot set it) + the deviation
  rejection loop.
- Skipping the signature → claim the binding record with a policy version
  enabling exact replay, signed *or* content-addressed.
- Using a rules engine vs a scoring engine → claim "deterministic decision engine"
  generically.

### Prior-art search seeds
reproducible AI decision; deterministic verdict with LLM narration; auditable
agent decision record; LLM output validation against ground truth; provenance-
bound decision log; regulated AI explainability; neuro-symbolic decision gating.

---

## P3 — Governed context envelope (permission/lineage/masking-bound context)

**Maps to bet:** B4 (Governed Context Envelope) / EASL.
**§101 strength:** Medium–Strong (technical access-control mechanism applied to
*assembled* context that mechanically constrains downstream automated output —
an improvement to data-security/governance in agentic systems).

### Field
Governed context assembly for agentic systems operating over siloed enterprise
data with per-element access, lineage, and privacy constraints (GxP/HIPAA/GDPR).

### Problem
"Connect the dots across fragmented systems and let an agent act" is the generic
agentic pitch (MCP connectors, ontology graphs). But in regulated pharma, context
assembled from many systems carries **heterogeneous, per-element** permission,
lineage, and masking obligations. If those obligations are dropped during
assembly — as they are when context is flattened into a prompt — the agent can
emit outputs that leak masked fields, exceed the requester's entitlements, or
break lineage/audit. The technical problem: **bind governance metadata to each
assembled context element such that the downstream agent's *permitted output* is
mechanically constrained by that metadata at the data-binding layer**, not by
prompt instruction.

### Prior approaches and their limits
- **Row/column security at the source DB**: protects the store, but once data is
  pulled into an assembled context/prompt the constraint is lost.
- **MCP / tool connectors**: deliver data to the model with **no** travelling
  governance envelope; permission/lineage/masking are not enforced post-assembly.
- **Prompt-level instructions** ("don't reveal masked fields"): advisory, not
  mechanical; defeated by jailbreaks/hallucination.

### The invention
A method that attaches **machine-enforceable governance metadata** (permission
scope, lineage, masking policy) to **each element of context assembled from
heterogeneous source systems**, forming a **governed context envelope**, and that
**gates the downstream agent's permitted outputs by that per-element metadata at
the binding layer** — e.g., masked fields are non-emittable, out-of-entitlement
elements are excluded pre-inference, and every emitted output inherits a lineage
record. The envelope travels *with* the context through the agent pipeline.

Key technical specifics:
1. **Per-element envelope**: each assembled element carries `{permissionScope,
   lineage, maskingPolicy}` — not a single context-level ACL.
2. **Pre-inference filtering**: elements outside the requester's entitlement are
   removed before the model sees them (the model cannot leak what it never got).
3. **Output-binding gate**: emitted outputs are constrained by the masking policy
   of the elements they derive from (masked → redacted/blocked at emission), and
   each output inherits a lineage record for audit.
4. **Mechanical, not advisory**: enforcement is at the data-binding layer,
   independent of model cooperation.

### Independent claim sketch (method)
A computer-implemented method comprising:
- (a) assembling a context from a plurality of heterogeneous source systems, each
  context element being associated with **governance metadata** comprising a
  permission scope, a lineage descriptor, and a masking policy;
- (b) forming a **governed context envelope** in which the governance metadata is
  bound to its respective context element and travels with the context through an
  agent pipeline;
- (c) **filtering**, prior to inference, context elements whose permission scope
  is not satisfied by a requester's entitlement;
- (d) providing the filtered, enveloped context to an automated agent; and
- (e) **gating** the agent's emitted output by the masking policies and permission
  scopes of the context elements from which the output derives, such that the
  output is mechanically constrained independent of the agent's cooperation, and
  associating a lineage record with the emitted output.

### Dependent claims (sketch)
- Masking policy enforcement redacts or blocks emission of masked field values.
- The lineage descriptor enables reconstruction of each output's source elements
  for audit.
- The permission scope is evaluated against a just-in-time entitlement that may
  expire.
- The envelope is propagated unchanged across multiple chained agent steps.
- Governance metadata derives from a semantic layer mapping source schemas to a
  common data model (e.g., OMOP CDM).

### Technical effect (§101 hook)
A specific access-control/data-governance mechanism that **mechanically constrains
the output of a non-deterministic automated agent** based on per-element metadata
bound to assembled context — improving data security and compliance of an agentic
system in a way prompt-level instruction cannot. The travelling, per-element,
output-binding envelope is the non-generic technical core.

### Embodiment / reduction to practice
- EASL (Enterprise Agentic Semantic Layer) agents — Modeling/Context/Memory/
  Retrieval/**Compliance** — are the architectural basis; the Compliance agent is
  the envelope enforcer.
- Existing governed surfaces (dynamic masking in the marketplace preview;
  JIT/risk-gated access; multi-tenant isolation with governance policies) are
  partial reductions to practice; B4 formalizes them into a single travelling
  per-element envelope with an output-binding gate.

### Design-arounds to pre-empt
- Context-level ACL instead of per-element → claim "each context element
  associated with governance metadata."
- Enforcing only at retrieval, not at emission → claim the **output-binding gate**
  as a distinct step.
- Advisory prompt masking → claim enforcement "independent of the agent's
  cooperation / at the data-binding layer."

### Prior-art search seeds
attribute-based access control for LLM context; data lineage propagation in agent
pipelines; dynamic data masking for generative output; policy-bound context
window; provenance-aware retrieval augmentation; governed RAG; entitlement
filtering pre-inference.

---

## Cross-cutting: the anchor combination claim (P2 + P3 + P4)

The broadest, hardest-to-design-around asset is the **integrated system**: a
governed context envelope (P3) feeding a deterministic verdict boundary (P2) whose
signed records accrue into a provenance-keyed decision-memory graph (P4). Filing
P1–P3 individually protects the strongest pieces; a combination/system claim
covering the *interlocked stack* mirrors the Strategy-D thesis and is the most
defensible anchor. Recommend discussing a system-claim umbrella with counsel
alongside the three method filings.

---

## Action checklist (pre-filing)

- [ ] Engage patent counsel; share this doc under privilege.
- [ ] Per-invention FTO / prior-art search using the seeds above.
- [ ] Decide trade-secret vs patent split for numeric constants (keep weights/
      thresholds as trade secret; claim the method shape).
- [ ] File provisionals for **P1, P2, P3** before any public disclosure of the
      methods; gate demos/blogs/talks until filed.
- [ ] Evaluate the **P2+P3+P4 system/combination** anchor claim with counsel.
