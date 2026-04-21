# PRD: Agentic Research Protocol Authoring (HelixOS APA)

## 1. Introduction/Overview
HelixOS Agentic Protocol Authoring (APA) is an enterprise-grade system designed for **Research Scientists** to automate and systematize the creation of scientific research protocols. The system focuses on **Cochrane-aligned evidence gathering** and **Hybrid Data Discovery**, ensuring that every step of the literature review and protocol drafting process is grounded in verifiable scientific data.

By utilizing a "Multi-Agent Harness," the system provides professional traceability and scientific excellence, requiring mandatory human-in-the-loop (HITL) sign-offs at critical methodological gates (PICO, Search Strategy, Screening, and Extraction).

## 2. Goals
- **Automate Search Strategy**: Generate complex, database-specific search strings (PubMed, Cochrane, etc.) based on PICO parameters.
- **Agentic Screening**: Perform multi-pass screening of hybrid data (Web APIs + User Archives) with transparency in inclusion/exclusion reasoning.
- **Scientific Excellence**: Maintain a professional "Methods Log" for all agent actions to ensure reproducibility and traceability.
- **Methodological Guardrails**: Enforce mandatory sign-offs at every stage to prevent "Agent Drift" and ensure human accountability.
- **Evidence Matrix Integration**: Automatically populate a structured repository of facts linked to source documents.

## 3. User Stories

### US-001: PICO-to-Search-Strategy Generation
**Description:** As a Research Scientist, I want to input my PICO parameters so the system can generate optimized search strategies across multiple databases.

**Acceptance Criteria:**
- [ ] User can define Population, Intervention, Comparison, and Outcome (PICO) fields.
- [ ] System generates database-specific search strings (e.g., Boolean strings for PubMed, Cochrane Library).
- [ ] Search strings are reviewable and editable by the user.
- [ ] **Mandatory Sign-off**: User must "Lock Strategy" before proceeding to discovery.

### US-002: Hybrid Data Discovery (Web + Archive)
**Description:** As a Research Scientist, I want the agents to discover evidence across public databases and my private research archives.

**Acceptance Criteria:**
- [ ] Integration with PubMed, ClinicalTrials.gov, and BioRxiv APIs.
- [ ] Ability for users to upload/point to local PDF archives.
- [ ] De-duplication of results across hybrid sources.
- [ ] **Acceptance Gate**: User reviews the "Discovery Dashboard" showing the total document count and source breakdown.

### US-003: Agentic Multi-Pass Screening
**Description:** As a Research Scientist, I want specialized agents to perform initial screening of discovered documents based on the signed-off protocol.

**Acceptance Criteria:**
- [ ] Title/Abstract screening pass with "Include/Exclude/Unsure" logic.
- [ ] Full-text screening pass for "Included" documents.
- [ ] Reasoning transparency: Every agent decision must include a "Rationale Snippet" from the text.
- [ ] **Mandatory Sign-off**: User must review and confirm the final "Included Studies" list.

### US-004: Evidence Matrix Population
**Description:** As a Research Scientist, I want the extracted data points to be organized into a structured matrix for synthesis.

**Acceptance Criteria:**
- [ ] Automated extraction of key study characteristics (Sample Size, Effect Measures, Baseline Characteristics).
- [ ] Every extracted fact is hyperlinked to the specific page/paragraph in the source PDF.
- [ ] **Mandatory Sign-off**: User validates the extracted data quality before final protocol drafting.

### US-005: Scientific Excellence Methods Log
**Description:** As a Research Scientist, I want a persistent log of all agentic operations to demonstrate the rigor of my review.

**Acceptance Criteria:**
- [ ] Log captures: LLM version, system prompt, tool choices, and raw API responses.
- [ ] Exportable "Methods Appendix" in Markdown/PDF format.
- [ ] No manual editing allowed once a stage is "Signed-off".

## 4. Functional Requirements
- **FR-1**: The system must provide a PICO configuration wizard.
- **FR-2**: The "Agent Harness" must block downstream execution until the current stage has a digital signature/sign-off from the user.
- **FR-3**: Agents must report "Coverage Saturation" metrics (e.g., when new searches yield diminishing returns).
- **FR-4**: The search engine must support MeSH terms and ontology-based normalization (grounded in Helix Bio/Pipeline graphs).
- **FR-5**: The UI must show a "Confidence Score" for each agent-driven extraction or screening decision.

## 5. Non-Goals
- **No Self-Correction without Review**: Agents will not "fix" a search strategy or inclusion list without human intervention.
- **No Public Cloud LLM for Private Data**: All private archive processing must comply with internal data privacy boundaries (e.g., VPC-hosted models or private endpoints).
- **No GxP/21 CFR Part 11 Compliance (In Scope)**: Focus is on "Scientific Excellence" and professional traceability, not full regulatory validation for trial submissions.

## 6. Design Considerations
- **Premium Research Canvas**: A sidebar-driven workspace (similar to `research-canvas.tsx`) where the PICO parameters and Evidence Matrix are always visible.
- **"Methods" Timeline**: A visual horizontal stepper tracking the progress and sign-offs (PICO -> Strategy -> Discovery -> Screening -> Extraction).

## 7. Technical Considerations
- **Vector Store**: Use FAISS or PGVector for indexing hybrid documents.
- **Agent Orchestration**: Modular "Librarian", "Screener", and "Extractor" agents with distinct system prompts and tool access.
- **Integrations**: PubMed E-Utilities, CrossRef, and local S3/File system for archives.

## 8. Success Metrics
- **Reduction in Strategy Time**: Decrease time from question formulation to search strategy lock by 50%.
- **Screening Performance**: Achieve >= 95% agreement with human screening for "Clearly Excluded" documents.
- **Traceability**: 100% of claims in the final protocol must have direct bidirectional links to source data.

## 9. Open Questions
- Should the "Librarian Agent" suggest alternative PICO frameworks (e.g., SPICE or Spider) for non-intervention questions?
- How should conflicts between two "Screener" agents be resolved before escalation to the human?
