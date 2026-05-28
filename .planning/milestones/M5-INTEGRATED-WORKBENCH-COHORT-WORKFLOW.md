# Integrated Workbench-Cohort-Protocol Workflow Design

**Context:** Evidence Center v2 design synthesizing protocol upload, cohort library, and study workbench into a cohesive evidence generation platform with multi-directional reuse.

**Status:** Design (input to Phase 15 and Phase 16 planning)

---

## 1. Overview: Actors and Entry Points

### Primary Personas
- **Evidence Researcher**: Designs studies from domain questions; needs quick study setup + reusable cohort primitives.
- **Clinical Reviewer**: Validates cohort and protocol logic; needs traceability and amendment controls.
- **Data Operations**: Curates protocol templates and cohort library; manages governance gates.
- **Study Admin**: Monitors feasibility, governs study transitions, manages exports.

### Entry Points

| Entry Point | Actor | Current State | Future Synergy |
|-------------|-------|---------------|----------------|
| **Upload Protocol** | Evidence Researcher | `/api/protocol/upload` extracts raw PICO | Route to cohort-intent contract; pre-populate study workbench |
| **Create Study** | Evidence Researcher | `/evidence-center/studies/new` wizard | Auto-populate PICO from recent protocols; suggest matching cohorts |
| **Search Cohorts** | Evidence Researcher / Reviewer | `/evidence-center/cohorts` browse/filter | Instantiate cohort as new study variable; link back to parent protocol |
| **Evidence Workbench** | Evidence Researcher / Admin | `/evidence-center` canvas + tabs | Launch mini cohort-authoring; add protocol version histories |
| **Feasibility Check** | Study Admin | Inline in workbench | Show pre-generated cohort feasibility snapshots; allow draft rollback |

---

## 2. Core Data Flow: Protocol → Cohort → Study → Workbench

### 2.1 Scenario: Researcher Uploads Clinical Protocol

```
┌─────────────────────────────────────┐
│  Evidence Researcher                 │
│  Uploads regulatory trial protocol   │
└────────────┬────────────────────────┘
             │
             ▼
    ┌────────────────────────┐
    │ Protocol Upload Flow   │
    │ POST /api/protocol/... │
    └────────┬───────────────┘
             │
    ┌────────▼──────────────────────────────────────────────┐
    │ Phase 15: Extract & Ground                            │
    │ • Parse protocol → cohort-intent artifact             │
    │ • Extract: population, index, inclusion, exclusion    │
    │ • Extract code lists → map to OMOP/Athena             │
    │ • Persist intent + mappings with provenance           │
    └────────┬───────────────────────────────────────────────┘
             │
    ┌────────▼──────────────────────────────────────────────┐
    │ Phase 16: Agentic Cohort Build (Future)               │
    │ • Generate rule drafts from intent + mappings         │
    │ • Emit rationale and confidence for each rule         │
    │ • Support reviewer checkpoint + rule approval         │
    └────────┬───────────────────────────────────────────────┘
             │
    ┌────────▼──────────────────────────────────────────────┐
    │ Phase 17: Feasibility & Iteration (Future)            │
    │ • Pre-execution checks (size, attrition, fields)      │
    │ • Show feasibility snapshot with diagnostics          │
    │ • Support versioning + semantic diffs                 │
    └────────┬───────────────────────────────────────────────┘
             │
    ┌────────▼──────────────────────────────────────────────┐
    │ Cohort Published → Available in Library               │
    │ • List cohort in /evidence-center/cohorts             │
    │ • Link back to source protocol + extraction intents   │
    │ • Tags: domain, source, confidence, version           │
    └────────┬───────────────────────────────────────────────┘
             │
    ┌────────▼──────────────────────────────────────────────┐
    │ Result: Reusable Artifact                             │
    │ • Cohort available for new studies                    │
    │ • Protocol preserved with audit trail                 │
    │ • Mappings + rationale exportable                     │
    └──────────────────────────────────────────────────────┘
```

### 2.2 Scenario: Researcher Starts New Study

```
┌──────────────────────────────────────────────────────┐
│ Evidence Researcher clicks "Create Study"             │
│ Route: /evidence-center/studies/new                   │
└──────────────────┬───────────────────────────────────┘
                   │
         ┌─────────▼──────────────────┐
         │ Enhanced Study Wizard       │
         ├────────────────────────────┤
         │ 1. Recent Protocols         │
         │    (Suggestions from Phase  │
         │     15 extraction history)  │
         │                            │
         │ 2. PICO Template Picker    │
         │    • Load from recent      │
         │    • Search library        │
         │    • Enter custom          │
         │                            │
         │ 3. Cohort Suggestion Panel │
         │    Matching cohorts from   │
         │    Cohort Library that fit │
         │    inferred PICO           │
         │                            │
         │ 4. Continue to Workbench   │
         └─────────┬──────────────────┘
                   │
         ┌─────────▼──────────────────────────────────┐
         │ Study Workbench Initializes                │
         │ • PICO pre-populated or linked             │
         │ • Suggested cohort pinned to sidebar       │
         │ • Protocol version history available       │
         │ • Feasibility indicators ready             │
         └─────────┬──────────────────────────────────┘
                   │
         ┌─────────▼──────────────────────────────────┐
         │ Researcher Can:                            │
         │ • Refine cohort rules inline               │
         │ • Lock cohort version for study            │
         │ • Upload new protocol variant              │
         │ • Run feasibility or push to review        │
         └──────────────────────────────────────────┘
```

### 2.3 Scenario: Researcher Browses and Instantiates a Cohort

```
┌───────────────────────────────────────────┐
│ Evidence Researcher navigates Cohort      │
│ Library: /evidence-center/cohorts          │
└─────────────────┬───────────────────────┘
                  │
      ┌───────────▼─────────────────┐
      │ Cohort Library Browse        │
      │ • Search by domain          │
      │ • Filter by status          │
      │ • Sort by recency/maturity  │
      └───────────┬─────────────────┘
                  │
      ┌───────────▼──────────────────────────────┐
      │ Researcher Selects Cohort Card           │
      │ Shows:                                   │
      │ • Source protocol + extraction date     │
      │ • Mapping confidence & unmapped items   │
      │ • Feasibility snapshot (if available)   │
      │ • Rule rationale preview                │
      └───────────┬──────────────────────────────┘
                  │
      ┌───────────▼──────────────────────────────┐
      │ Option 1: "Use in New Study"             │
      │ → Launches study wizard with PICO       │
      │    pre-populated from cohort definition  │
      │                                          │
      │ Option 2: "View Source Protocol"         │
      │ → Shows original upload + mappings      │
      │    with phase 15 traceability            │
      │                                          │
      │ Option 3: "Clone & Iterate"              │
      │ → Opens inline cohort editor             │
      │    (Phase 17 feature)                    │
      │    with version tracking                 │
      └──────────────────────────────────────────┘
```

---

## 3. Multi-Directional Reuse Patterns

### 3.1 Workbench-to-Cohort-Library

**Pattern: "Save Study Cohort as Template"**
- Researcher designs study cohort in workbench with specific rules + feasibility validation.
- Right-clicks cohort panel → "Export as Reusable Template".
- System:
  - Captures final cohort definition + feasibility snapshot.
  - Generates domain-neutral naming and description.
  - Adds researcher + date + rationale metadata.
  - Publishes to Cohort Library with `status: draft` or `certified` depending on approvals.
- Result: New entry in cohort library linked to originating study and researcher.

### 3.2 Cohort-Library-to-Protocol-Variant

**Pattern: "Adapt Library Cohort to New Protocol"**
- Researcher uploads new protocol variant (slightly different population criteria).
- Phase 15 extraction generates new cohort-intent.
- System detects existing similar cohort in library → shows "variant suggestion" panel.
- Researcher can:
  - Adopt existing cohort with minor amendments (Phase 17).
  - Create new cohort based on similar parent (audit trail preserved).
  - Merge new criteria into parent cohort versioning (with governance gates).

### 3.3 Study-to-Feasibility-to-Cohort-Update

**Pattern: "Feasibility Failure → Cohort Revision"**
- Study feasibility check fails (e.g., insufficient denominator or missing key field).
- Feasibility diagnostics surface in workbench + suggest cohort rule changes.
- Researcher can:
  - Launch inline cohort editor with diagnostic hints.
  - Modify rules and re-run feasibility (Phase 17 fast-loop).
  - Save updated cohort as new version linked to study + original protocol.
  - Export amended cohort back to library with amendment rationale.

### 3.4 Cross-Study Protocol Sharing

**Pattern: "Promote Protocol as Study Template"**
- Study Admin completes regulatory study using a particular protocol.
- Admin clicks "Promote Study Protocol as Template".
- System:
  - Captures final PICO, cohort, and protocol version.
  - Creates a template record linking protocol → cohort library entry → study artifact.
  - Makes template discoverable for future studies in same domain.
  - Adds version and governance constraints (e.g., "can clone but not edit").
- Result: New researchers see protocol-cohort pair as "approved template" in study wizard.

---

## 4. Unified Data Model: Artifact Lineage

```
┌──────────────────────────────────────────────────────────────┐
│ Protocol Upload Artifact (Phase 15 input)                    │
│ • id: upload-123                                             │
│ • file_ref: s3://protocols/trial-xyz.pdf                     │
│ • extracted_at: 2026-05-28                                   │
│ • extraction_method: docling_hybrid                          │
└────────────────┬───────────────────────────────────────────┘
                 │ generates
                 ▼
┌──────────────────────────────────────────────────────────────┐
│ Cohort Intent Artifact (Phase 15 output)                     │
│ • id: intent-456                                             │
│ • parent_upload: upload-123                                  │
│ • population: {...normalized...}                            │
│ • temporal_anchors: {...index_date, lookback...}            │
│ • inclusion_criteria: [...]                                  │
│ • exclusion_criteria: [...]                                  │
│ • code_lists_attached: [code-list-001, ...]                 │
│ • provenance: {...mapping lineage...}                       │
│ • confidence: 0.85                                           │
└────────────────┬───────────────────────────────────────────┘
                 │ → mapping resolution
                 ▼
┌──────────────────────────────────────────────────────────────┐
│ Mapping Resolution Artifact (Phase 15 output)                │
│ • id: mapping-789                                            │
│ • parent_intent: intent-456                                  │
│ • code_mappings: [...]                                       │
│ • unmapped_count: 3                                          │
│ • mapping_confidence: 0.92                                   │
│ • alternatives: [...ranked candidates...]                   │
└────────────────┬───────────────────────────────────────────┘
                 │ → agentic build
                 ▼
┌──────────────────────────────────────────────────────────────┐
│ Cohort Draft Artifact (Phase 16 output)                      │
│ • id: draft-abc1                                             │
│ • parent_mapping: mapping-789                                │
│ • inclusion_rules: [{rule, source, confidence, rationale}...]│
│ • exclusion_rules: [{rule, source, confidence, rationale}...]│
│ • temporal_logic: {...}                                      │
│ • status: draft | approved | locked                          │
│ • reviewer_checkpoints: [{reviewer, action, timestamp}...]  │
│ • created_by: researcher-id                                  │
└────────────────┬───────────────────────────────────────────┘
                 │ → feasibility check
                 ▼
┌──────────────────────────────────────────────────────────────┐
│ Feasibility Snapshot (Phase 17 output)                       │
│ • id: feasibility-def1                                       │
│ • parent_cohort_draft: draft-abc1                            │
│ • denominator_estimate: 45230                                │
│ • key_field_availability: 0.98                               │
│ • attrition_estimate: 0.15                                   │
│ • status: pass | warn | fail                                 │
│ • diagnostics: [{issue, remediation_hint}...]               │
│ • snapshot_date: 2026-05-28T14:00:00Z                        │
└────────────────┬───────────────────────────────────────────┘
                 │ → publish
                 ▼
┌──────────────────────────────────────────────────────────────┐
│ Published Cohort Library Entry                               │
│ • id: cohort-xyz001                                          │
│ • name: "Adult NSCLC, Treatment-Naive (Trial ABC)"           │
│ • parent_drafts: [draft-abc1, draft-abc2]                    │
│ • parent_protocol: protocol-456                              │
│ • latest_feasibility: feasibility-def1                       │
│ • version: 1.2                                               │
│ • status: certified | review | draft                         │
│ • domain_tags: ["oncology", "nsclc", "lung"]                 │
│ • usage_count: 3 (linked studies)                            │
└──────────────────────────────────────────────────────────────┘
         │
         ├─→ Study 1 uses cohort-xyz001 (version 1.0)
         ├─→ Study 2 uses cohort-xyz001 (version 1.2, amended)
         └─→ Study 3 cloned cohort-xyz001 → created cohort-xyz002
```

---

## 5. UI/UX Touchpoints and Integrated Views

### 5.1 Enhanced Workbench Sidebar

```
Evidence Center Workbench
├─ [Canvas] Study Design
│  └─ PICO locked: Protocol-v2 (uploaded 2026-05-27)
│  └─ Cohort: "Adult NSCLC (TrialABC)" [v1.2]
│     ├─ Status: Feasibility Passed ✓
│     ├─ Population: 45,230 estimated
│     ├─ [View Rules] → show rationale + provenance
│     ├─ [Amend] → inline editor with version tracking
│     ├─ [Save as Template] → export to library
│     └─ [Protocol History] → show upload timeline
│
├─ [Feasibility] Checks & Gating
│  ├─ Denominator Status: 45,230 (PASS)
│  ├─ Key Fields: 98% available (PASS)
│  ├─ Attrition: 15% estimated (WARN)
│  └─ [View Cohort Diagnostics] → Phase 17 output
│
├─ [Library] Cohort Palette
│  ├─ Recent: Adult NSCLC TrialABC (v1.2)
│  ├─ Suggested (by domain): RA Severe, T2D Naive...
│  ├─ [Search] → full library with filters
│  └─ [Create New] → launch cohort builder (Phase 16)
│
└─ [Review] Governance & Locks
   ├─ Protocol locked: YES (locked 2026-05-27)
   ├─ Cohort version: 1.2 (approved 2026-05-28)
   └─ [Amendment Workflow] → show pending changes
```

### 5.2 Cohort Library Detail View

```
Cohort: "Adult NSCLC (TrialABC)" v1.2
┌─────────────────────────────────────────────────────┐
│ Source Protocol                                     │
│ • Name: NCT12345678 Phase III Trial                 │
│ • Uploaded: 2026-05-27 by [Researcher Name]         │
│ • Extraction Confidence: 0.85                       │
│ • [View Full Protocol] [View Extraction Intents]    │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Cohort Rules & Traceability                         │
│ Inclusion:                                          │
│  ✓ Age >= 18, <= 80                                 │
│    Source: Protocol section 5.1.1                   │
│    Confidence: HIGH                                 │
│    Mapped to: [ICD-10 code range]                   │
│                                                     │
│  ✓ Diagnosis: Non-small cell lung cancer            │
│    Source: Protocol section 5.1.2                   │
│    Confidence: HIGH                                 │
│    Mapped to: SNOMED CT [...]                       │
│    Code List Used: lung-cancer-v2.csv               │
│                                                     │
│ Exclusion:                                          │
│  ✓ Prior chemotherapy in last 12 months             │
│    Source: Protocol section 5.2.1                   │
│    Confidence: MEDIUM                               │
│    [!] 3 codes in list unmapped                     │
│    [View & Approve] [Skip & Flag]                   │
│                                                     │
│ Temporal Logic:                                     │
│  Index event: Diagnosis date                        │
│  Lookback: 12 months                                │
│  [View in Timeline] [Edit Rules]                    │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Latest Feasibility Snapshot (2026-05-28)            │
│ Denominator: 45,230 ✓ PASS                          │
│ Key Fields: 98% ✓ PASS                              │
│ Attrition: 15% ⚠ WARN (consider inclusion adj.)    │
│                                                     │
│ [View Full Diagnostics] [Run Updated Check]        │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Usage & Versions                                    │
│ Active in Studies: 3                                │
│  • Study XYZ-001 (uses v1.0)                        │
│  • Study XYZ-002 (uses v1.2 + amendments)           │
│  • Study PQR-001 (cloned → created v1.2-fork)       │
│                                                     │
│ Version History:                                    │
│  v1.2 (current) - Updated 2026-05-28                │
│  v1.1 - Updated 2026-05-20                          │
│  v1.0 - Created 2026-05-15                          │
│                                                     │
│ [Use in New Study] [Clone & Amend] [View Timeline] │
└─────────────────────────────────────────────────────┘
```

### 5.3 Study Wizard Cohort Suggestion Panel

```
Create New Study: Step 2 - Cohort Selection
┌──────────────────────────────────────────────────────┐
│ Based on your PICO, we found:                        │
│                                                      │
│ ⭐⭐⭐ HIGH MATCH (95%)                                │
│ ┌────────────────────────────────────────────────┐  │
│ │ Adult NSCLC (TrialABC) v1.2                     │  │
│ │ • Population match: 98%                        │  │
│ │ • 45,230 estimated patients                    │  │
│ │ • Feasibility: PASS                            │  │
│ │ • Used in 3 studies                            │  │
│ │ [Select] [View Details] [Clone & Edit]         │  │
│ └────────────────────────────────────────────────┘  │
│                                                      │
│ ⭐⭐ GOOD MATCH (75%)                                 │
│ ┌────────────────────────────────────────────────┐  │
│ │ NSCLC Any Line v1.0                            │  │
│ │ • Population match: 74%                        │  │
│ │ • 128,450 estimated patients                   │  │
│ │ • Feasibility: WARN (high attrition)           │  │
│ │ [Select] [View Details]                        │  │
│ └────────────────────────────────────────────────┘  │
│                                                      │
│ ──────────────────────────────────────────────────  │
│ [Search Full Library] [Create Custom Cohort]        │
└──────────────────────────────────────────────────────┘
```

---

## 6. Implementation Sequence: Phases 15–18

### Phase 15: Intake + Semantic Grounding (Foundation)
- Create cohort-intent, code-list, and mapping-resolution artifacts.
- Persist protocol extraction output with provenance.
- No UI required yet; focus on data contracts and deterministic control-plane routing.
- **Endpoint:** `POST /api/cohort/intent` (from protocol extraction).

### Phase 16: Agentic Cohort Builder + Explainability (Generation)
- Implement deterministic rule generation from cohort-intent + mappings.
- Wire Phase 15 artifacts into cohort-draft generation.
- Add reviewer checkpoint APIs for rule approval.
- **Endpoints:** `POST /api/cohort/generate-draft`, `PUT /api/cohort/approve-rule`.
- **UI:** Inline cohort rule viewer with rationale panels (read-only in Phase 16).

### Phase 17: Feasibility + Iteration (Validation Loop)
- Pre-execution feasibility checks (size, fields, attrition).
- Versioning and semantic diffs for cohort drafts.
- Amendment workflow: draft → approved → locked → amend-pending.
- **Endpoints:** `POST /api/cohort/feasibility-check`, `POST /api/cohort/version`.
- **UI:** Feasibility summary cards, amendment dialogs, version timeline.

### Phase 18: Governance + Rollout Validation (Production)
- Publish workflow: cohort library listing with status transitions.
- Cross-study linking: show which studies use each cohort + version audit.
- Operator diagnostics and rollback procedures.
- **Endpoints:** `PUT /api/cohort/publish`, `GET /api/cohort/usage-graph`.
- **UI:** Library cards with usage badges, amendment history, rollback UX.

---

## 7. Open Design Questions for Phase 15/16 Discussion

1. **Canonical Temporal Logic Serialization**
   - Should cohort temporal rules serialize as SQL fragments, native domain types, or an intermediate DSL?
   - How do we version temporal logic changes without breaking existing queries?

2. **Confidence Threshold for Auto-Accept**
   - What mapping confidence score (0.0–1.0) triggers auto-approval vs. required reviewer gate?
   - Should thresholds vary by extraction method or domain?

3. **Feasibility Data Source**
   - Should feasibility snapshots run against synthetic, sampled, or shadow production sources by default?
   - Can we provide "estimated" feasibility without touching live data?

4. **Amendment Governance**
   - Once a cohort is locked in a study, what amendments require study protocol amendment vs. allowed as operational changes?
   - Should amendment rationale be mandatory, optional, or audit-logged but not exposed?

5. **Cross-Protocol Reuse Constraints**
   - If a cohort originates from a regulatory trial protocol, can it be reused in exploratory studies freely, or require governance gates?

---

## 8. Success Metrics (Aligned to M5 PRD)

- **Traceability:** 100% of published cohorts have end-to-end provenance from uploaded protocol through feasibility snapshot.
- **Reuse:** ≥3 new studies instantiated from Cohort Library per month by month 3.
- **Speed:** Median time from protocol upload to first feasible cohort draft reduced by 60%.
- **Quality:** 95%+ of generated cohort rules include traceable provenance (source + mapping lineage + confidence).
- **Governance:** 0 published cohorts without lock/amend audit trail; 100% of amendments logged.
