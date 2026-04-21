# PRD: Data Partnership Hub (Management Layer)

## Introduction
The Data Partnership Hub is a strategic command center within Helix OS designed for the management persona. It provides holistic oversight of data vendors, licensed assets, and partnership "health" to de-risk procurement and optimize the value of external data.

## Goals
- Centralize all data vendors and their associated assets in a single workspace.
- Monitor real-time and historical SLA performance across technical and business dimensions.
- visualize partnership readiness using a multi-dimensional "Partnership Readiness Score".
- Enable AI-driven analysis of leadership sentiment toward specific partnerships.
- Facilitate human-in-the-loop review cycles for degrading partnerships.

## User Stories

### US-001: Partnership Summary Dashboard
**Description:** As a Management user, I want a high-level summary of all active data partnerships so that I can identify at-risk vendors quickly.

**Acceptance Criteria:**
- [ ] List of all current vendors with counts of licensed data assets.
- [ ] Aggregate "Integrity Score" per vendor.
- [ ] Verify in browser using dev-browser skill.

### US-002: Partnership Readiness Radar
**Description:** As a Management user, I want a radar chart visualizing partnership readiness across four pillars so that I can understand the nature of partnership friction.

**Acceptance Criteria:**
- [ ] Radar chart showing Leadership Support, Business Model Match, Continuous Investment, and Openness.
- [ ] Tooltip detail for each axis.
- [ ] Verify in browser using dev-browser skill.

### US-002.1: TA Data Needs & Capability Gap Analysis
**Description:** As a Management user, I want to see a cross-mapping of TA data needs (e.g., Oncology, Immunology) against current vendor capabilities so I can identify procurement gaps.

**Acceptance Criteria:**
- [ ] View TA "Data Wishlist" (e.g., needs for Multimodal data, Gen-Seq, Long-term outcomes).
- [ ] Identification of capability needs (NLP, Common Tokenization).
- [ ] Gap analysis visualization (Available vs. Needed).

### US-002.2: Vendor Ecosystem Map
**Description:** As a Management user, I want to understand a vendor's partnership ecosystem (e.g., who handles their tokenization, who are their primary resellers) to manage third-party risk.

**Acceptance Criteria:**
- [ ] Visual map or list of a vendor's strategic partners.
- [ ] Ecosystem "Reach" score.

### US-003: AI Leadership Sentiment Analysis
**Description:** As an Operations Lead, I want the system to analyze strategy docs and meeting minutes to score "Leadership Support" so that the score is grounded in evidence.

**Actionable Logic:**
- [ ] Agents scan `procurement_docs` and `meeting_summaries` for sentiment tokens.
- [ ] Resulting score (0-100) is injected into the `PartnershipHub` registry.

### US-004: Hybrid SLA Monitoring
**Description:** As a Management user, I want to see both real-time technical uptime and business delivery trends for my data vendors.

**Acceptance Criteria:**
- [ ] Historical trend line for "Time to delivery".
- [ ] Real-time pulse for technical API availability.
- [ ] Aggregated uptime % for the last 30 days.

### US-005: Partnership Review Trigger
**Description:** As a CDO, I want to be notified when a score drops below threshold so I can initiate a formal review.

**Acceptance Criteria:**
- [ ] Trigger `InitiatePartnershipReview` action when score < 60.
- [ ] Manual override to "Mute" alerts for specific vendors.

## Functional Requirements
- FR-1: Define `DataVendor` and `PartnershipHub` entities in the Semantic Registry.
- FR-2: Implement `CalculatePartnershipScore` action using Radar logic.
- FR-3: Store historical SLA data in `sys_vendor_metrics` table.
- FR-4: Provide a "Leadership Support" derivation task in the agentic substrate.

## Non-Goals
- No automated termination of contracts without human approval.
- No direct payment processing within the hub (procurement only).

## Technical Considerations
- Reuse `ProvenanceView` foundations for lineage tracking.
- Integrate with `SearchOrchestrator` for document scanning.
- Dashboard to use `Recharts` or similar for the Radar visualization.

## Success Metrics
- 30% reduction in "surprise" SLA breaches.
- Executive review prep time reduced from hours to minutes.
- Verified evidence-based scoring for all top 10 vendors.
