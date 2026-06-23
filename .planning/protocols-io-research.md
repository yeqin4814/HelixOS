# Protocol Engine Expansion Research
**Date:** 2026-06-22 | **Source:** https://www.protocols.io/file-manager/69CBDC316EA011F194660A58A9FEAC02 | **Status:** Design Inspiration

---

## Executive Summary

Protocols.io is a production reference implementation for collaborative, reproducible method management. This research extracts feature and UX patterns applicable to Helix OS Protocol Engine expansion.

**Core Insight:** Protocol platforms succeed when they balance rigid structure (reproducibility) with collaborative flexibility (evolution).

---

## 1. Feature Patterns from protocols.io

### 1.1 File Manager & Organization
| Feature | protocols.io Pattern | Helix Application |
|---------|-------------------|-------------------|
| **Hierarchical Navigation** | Workspace → Collections → Protocols → Versions | Protocol Projects → Categories → Protocols → Iterations |
| **Search & Filter** | Full-text + metadata filters (domain, technique, reagents) | Full-text + pharma filters (indication, biomarker, endpoint) |
| **Bulk Operations** | Select multiple for export/share/archive | Select multiple for governance review/approval |
| **Version Control** | Immutable previous versions + changeset tracking | Immutable protocol history + comparison view |
| **Tagging System** | Author-assigned + system-assigned tags (complexity, reproducibility) | Author + regulatory tags (GCP, 21 CFR Part 11, etc.) |

### 1.2 Collaboration & Workflow
- **Central Organization Hub:** Protocols grouped into named workspaces with role-based permissions
- **Comment Threading:** Step-level discussions preserved in version history
- **Concurrent Editing:** Real-time cursor presence + granular locking at section level
- **Audit Trail:** Complete record of who changed what, when (for compliance)
- **Approval Gates:** Multi-reviewer sign-off before publishing/versioning

### 1.3 Protocol Execution
- **Interactive Protocol Runner:** Step-by-step checklist with state persistence
- **In-situ Notes:** Attach observations/deviations to specific steps during execution
- **Media Embedding:** Video tutorials + reagent images + protocol flowcharts
- **Parameter Guidance:** Input validation + reagent volume calculators
- **Export to Lab:** PDF with QR codes linking back to live version

### 1.4 Reproducibility & Reporting
- **Structured Metadata:** Reagents (vendor/lot), equipment specs, environmental conditions
- **DOI Assignment:** Citable protocol versions (ISSN 2473-1838)
- **Reproducibility Scoring:** Completeness indicators (% metadata filled)
- **Dataset Integration:** Link to experimental data / raw files stored externally
- **FAIR Compliance:** Findable, Accessible, Interoperable, Reusable principles

---

## 2. UI/UX Patterns Worth Adopting

### 2.1 Information Architecture
```
Flat Tab Interface (horizontal)
├── Overview / Summary
├── Full Protocol (expanded steps)
├── Version History
├── Reviews & Comments
├── Execution Runs
└── Attached Data / References
```

**Why it works:**
- Quick context switching without deep navigation
- Version history always accessible without drilling down
- Comments bubble up as tabs (signal of activity)

### 2.2 Visual Hierarchy
- **Card-based Layouts:** Each protocol version = card with metadata pill badges
- **Metadata Pills:** Tags render as dismissible pills (easy filtering)
- **Status Badges:** Version state (draft, review, published, deprecated) at top-right
- **Breadcrumb Trail:** Workspace > Category > Protocol name (minimal but clear)

### 2.3 Interaction Patterns
| Pattern | Use Case | Benefit |
|---------|----------|---------|
| **Bulk Select (checkbox header)** | Select multiple protocols for action menu | Efficient batch operations |
| **Inline Edit (pencil icon)** | Quick title/description updates | Low friction updates |
| **Expandable Rows** | Metadata preview (author, date, version count) | Scan-friendly list |
| **Filter Sidebar (sticky)** | Persistent filters while scrolling | Maintain filter context |
| **Search with Autocomplete** | Tag/author/title suggestions | Discover related protocols |

### 2.4 Dark Mode + Accessibility
- **Inter font** (system font stack fallback to Roboto) — legible, widely available
- **WCAG 2.1 AA** contrast ratios on action buttons + text
- **Keyboard Navigation:** Tab through cards, spacebar to select, arrow keys to navigate
- **Screen Reader Labels:** ARIA labels on metadata pills, icon buttons

---

## 3. Pharmaceutical/Evidence-Specific Expansions

### 3.1 Regulatory Compliance Features (21 CFR Part 11 Ready)
- **Immutable Audit Trail:** Timestamp + user + action + reason for every change
- **Electronic Signature Workflow:** Multi-factor auth + digital signature on protocol lock
- **Role-Based Access Control:** Define who can edit/review/approve by role template
- **Data Integrity Checks:** Checksums on stored protocol versions
- **Backup & Disaster Recovery:** Regular snapshots with recovery attestation

### 3.2 Clinical Trial Integration
- **Protocol-to-Cohort Linking:** Protocol version → Cohort ID → Study arm
- **Endpoint Mapping:** Protocol steps cross-reference measured endpoints
- **Inclusion/Exclusion Rules:** Codified as structured fields, not free text
- **SAE/AE Reporting:** Direct link to adverse event if protocol used in trial

### 3.3 Evidence Quality Indicators
- **Reproducibility Checklist:**
  - ✓ Reagent vendors/lot numbers
  - ✓ Equipment serial numbers
  - ✓ Environmental conditions (temp, humidity, light)
  - ✓ Timing specifications (incubation hours, etc.)
  - ✓ Acceptance criteria (QC thresholds)

- **Source Attribution:**
  - Inline citations to journal articles
  - DOI/PubMed links for methodology
  - Protocol version tracking back to originating study

---

## 4. Design Expansion Ideas for Helix Protocol Engine

### 4.1 Pharma-Specific Sidebar (Left Panel)
```
┌─ PROTOCOL NAVIGATOR ─────────────────┐
│ 📋 Protocol: "DMA Sample Prep v2.1"  │
├─────────────────────────────────────┤
│ 📊 Status: APPROVED (2026-05-15)    │
│ 🔒 Locked (Edit requires approval)   │
│ 👥 Authors: R. Smith, J. Chen       │
│ 🔖 Tags: GCP, Stability, Biomarker  │
├─────────────────────────────────────┤
│ 📑 Table of Contents                │
│  • Objective & Scope               │
│  • Materials & Equipment            │
│  • Step 1: Sample Intake [2-3 min] │
│  • Step 2: DMA Digest [45-60 min]  │
│  • Success Criteria                 │
│  • Appendix A: QC Forms            │
├─────────────────────────────────────┤
│ 🔍 Related Protocols                │
│  • DMA Data Review (v1.0)           │
│  • Sample Storage SOP (v3.2)        │
└─────────────────────────────────────┘
```

### 4.2 Protocol Execution Dashboard (New Tab)
- **Real-time Run Tracker:** Live checklist of in-progress protocol executions
- **Deviation Logger:** Quick-capture modal for deviations with severity flags
- **Resource Counter:** Reagent depletion warnings if batch usage exceeds safety threshold
- **Time Estimator:** Compare actual vs. expected step duration with trending
- **QC Inline:** Pass/Fail checklist at each step with auto-escalation to analyst on failure

### 4.3 Protocol Versioning Diff View
```
Left Column (v2.0)        |  Right Column (v2.1)
─────────────────────────────────────────────
Step 3: Centrifuge        |  Step 3: Centrifuge
2000g × 5 min @ 4°C       |  2000g × 5 min @ 4°C  
🟡 CHANGED:                |  
Spin wheel: N/A           |  Spin wheel: SETTING A
                          |
                          |  ✓ NEW NOTE:
                          |  "Ensure rotor cooling
                          |   before sample load"
─────────────────────────────────────────────
Change Request: "Prevent  |
thermal stress on samples"
Approved by: M. Lee (QA)  |
```

### 4.4 Evidence Chain View
```
[Original Publication] 
    ↓ cites methodology
[Reference Protocol] 
    ↓ adapted for indication
[Cohort Protocol v1.0] 
    ↓ refined after 50 runs
[Cohort Protocol v2.1] ← current (in Evidence Center)
    ↓ executed in
[Study XYZ Cohort: 250 patients]
    ↓ measured
[Primary Endpoint: OS at 24m]
```

### 4.5 Compliance Dashboard (Sidebar Widget)
```
✅ Protocol Compliance: 94%
├─ 21 CFR Part 11: PASS
├─ GCP Checklist: 9/10
│  └─ ⚠️ Missing: Ethics approval date
├─ Reproducibility: EXCELLENT
│  └─ 39/40 metadata fields filled
└─ Audit Trail: 247 events logged
```

---

## 5. Search & Discovery Expansion

### 5.1 Advanced Filters (Pharma Context)
- **By Regulatory Status:** Draft, Under Review, Approved, Deprecated, Archived
- **By GCP Compliance:** Compliant, Non-Compliant, Pending Review
- **By Biomarker:** Blood-based, Tissue, Imaging, Computational
- **By Study Phase:** Phase I, Phase II, Phase III, Post-Market
- **By Therapeutic Area:** Oncology, Cardiology, Immunology, etc.
- **By Protocol Age:** Created/Modified within X days

### 5.2 Smart Search Suggestions
```
Search: "DMA protocol"
↓
Suggestions:
→ "DMA protocols (exact match)" — 3 results
→ "Protocols with biomarker: DMA" — 12 results
→ "Protocols authored by DMA Working Group" — 8 results
→ "Protocols referenced in DMA Safety Study" — 2 results
```

---

## 6. Collaboration & Workflow Features

### 6.1 Multi-Reviewer Approval Flow
```
Protocol v2.1 awaiting review:
│
├─ 👨‍⚕️ Clinical Reviewer (R. Smith)
│  └─ ⏳ PENDING (requested 2026-06-15)
│
├─ 🧪 Lab Lead (J. Chen) 
│  └─ ✅ APPROVED (2026-06-20)
│     Comment: "Equipment specs validated"
│
└─ 📋 Compliance Officer (M. Lee)
   └─ ❌ CHANGES REQUESTED
      Comment: "Add 21 CFR ref in intro"
```

### 6.2 Comment Threading (Step-Level)
- Each protocol step has collapsible comment section
- Comments persist across versions (marked as "legacy" if step renumbered)
- Inline resolution: "Resolved by v2.1 update"
- Mention @colleagues for notification

### 6.3 Protocol Templates & Cloning
- **Start from Template:** Select therapy area + protocol type → pre-populated outline
- **Clone with Modifications:** Fork existing protocol, track divergence history
- **Batch Publishing:** Update related protocols (e.g., all SOP v-bumps) in one action

---

## 7. Analytics & Quality Metrics

### 7.1 Protocol Health Scorecard
```
Protocol: "DMA Sample Prep v2.1"

📈 Usage: 87 runs in past 90 days
   └─ Trend: +34% vs. prior 90 days
   
✓ Reliability: 96.5% first-pass success rate
   └─ Deviation incidents: 3 (all minor)
   
📊 Completeness: 39/40 metadata fields
   └─ Missing: Thermal cycling equipment redundancy
   
🔒 Compliance: 100% audit trail events recorded
   └─ Average approval time: 4.2 days
```

### 7.2 Execution Analytics
- **Step Duration Tracking:** Actual vs. expected times with anomaly detection
- **Deviation Patterns:** Most common protocol deviations flagged for revision
- **Success Criteria Trend:** % of runs meeting QC checkpoints over time
- **Operator Variability:** Compare run duration across operators (skill gap detection)

---

## 8. Pharma-Specific Data Models

### 8.1 Protocol Header Metadata
```yaml
Protocol:
  id: "PROT-2026-00847"
  title: "DMA Sample Preparation for Biomarker Analysis"
  version: "2.1"
  status: "APPROVED"
  therapeutic_area: "Oncology"
  indication: "HER2-negative breast cancer"
  
  gcp_compliant: true
  regulatory_status: "21 CFR Part 11 Ready"
  
  authors:
    - name: "R. Smith"
      role: "Protocol Developer"
      affiliation: "Clinical Lab"
  
  reviewers:
    - name: "J. Chen"
      role: "Lab Lead"
      approval_date: "2026-06-20"
      approval_signature: "digital_sig_hash"
  
  linked_studies: ["STUDY-XYZ", "STUDY-ABC"]
  linked_cohorts: ["COHORT-005", "COHORT-006"]
  
  evidence_references:
    - doi: "10.1001/jama.2024.12345"
      citation: "Smith et al. 2024"
      relevance: "Biomarker validation"
```

### 8.2 Step Execution Data
```yaml
Step:
  number: 3
  title: "Centrifuge Sample"
  
  parameters:
    - name: "RCF"
      value: 2000
      unit: "g"
      validation_rule: "range(1800, 2200)"
    
    - name: "Duration"
      value: 5
      unit: "minutes"
      
    - name: "Temperature"
      value: 4
      unit: "°C"
      validation_rule: "range(2, 8)"
  
  success_criteria:
    - "Sample pellet visible at tube bottom"
    - "Supernatant clarity: ≥90% transmittance"
  
  attached_media:
    - type: "video"
      url: "https://..."
      duration: "2:45"
    
  execution_log:
    - run_id: "RUN-2026-00005"
      actual_rcf: 2050
      actual_duration: 5.2
      actual_temp: 3.8
      deviations: []
      success_criteria_met: true
```

---

## 9. Expansion Roadmap Recommendations

### Phase 1 (M0-M1): Core File Manager Upgrade
- [ ] Hierarchical protocol organization (workspace/category/protocol)
- [ ] Advanced filter sidebar (regulatory status, compliance, therapeutic area)
- [ ] Version history tab with diff view
- [ ] Metadata completeness scoring

### Phase 2 (M2-M3): Collaboration & Approval
- [ ] Multi-reviewer approval workflow
- [ ] Step-level comment threading
- [ ] Audit trail logging for all changes
- [ ] Digital signature support (21 CFR Part 11 prep)

### Phase 3 (M4-M5): Execution & Analytics
- [ ] Protocol execution dashboard (real-time checklist)
- [ ] Deviation logger with auto-escalation
- [ ] Step duration tracking + analytics
- [ ] Evidence chain visualization

### Phase 4 (M6+): Advanced AI + Compliance
- [ ] Auto-suggestion for related protocols
- [ ] Protocol compliance risk scoring
- [ ] Deviation pattern analysis (ML-based)
- [ ] Automated completeness validation

---

## 10. Key Takeaways for Design

1. **Tab-Based Navigation > Deep Drilling:** Flatten access to version history, comments, execution logs
2. **Metadata Visibility:** Show regulatory status, compliance score at a glance
3. **Approval State as First-Class:** Make workflow state prominent (not buried in settings)
4. **Reproducibility as Default:** Mandatory fields for reagents, equipment, conditions
5. **Audit Trail Transparency:** Log every change for compliance; make searchable
6. **Step-Level Granularity:** Comments, deviations, media, success criteria all at step level
7. **Role-Based Visibility:** Different sidebar content for Analyst vs. QA vs. Exec
8. **Mobile-Ready:** Protocol runner on tablet during lab execution

---

## 11. Questions for Next Session

- Should Protocol Engine support **version branching** (experimental modifications)?
- Do we need **protocol translation** (e.g., scale-up parameters)?
- Should we integrate with **eCOA/ePRO systems** for in-trial deviations?
- How do we handle **deprecated protocols** (archive vs. mark-as-outdated)?
- Should Protocol Engine expose **API for external systems** (LIMS, ELN)?

---

**Document Status:** Research complete | Design spike selected and drafted

Follow-up artifact:
- [.planning/phases/PROTOCOL-ENGINE-APPROVAL-WORKFLOW-UI-SPIKE.md](.planning/phases/PROTOCOL-ENGINE-APPROVAL-WORKFLOW-UI-SPIKE.md)
