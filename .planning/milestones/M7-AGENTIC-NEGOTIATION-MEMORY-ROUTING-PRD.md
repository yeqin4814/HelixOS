# Milestone 7: Agentic Negotiation, Shared Memory, and Economic Routing PRD

Status: Draft
Owner Surface: Platform AI / Cross-workspace orchestration
Related Routes: /jarvis, /command-center, /evidence-center, future agentic workspace surfaces
Related Technical Spec: [docs/specs/agentic-negotiation-api-spec.md](../../docs/specs/agentic-negotiation-api-spec.md)

## 1. Problem

Helix OS already coordinates specialized workflows, but multi-agent execution is still mostly routed through local heuristics and transient context. That creates four platform limits:

1. Agent selection is not consistently optimized across quality, latency, cost, and risk.
2. Shared memory is fragmented across workspace state, route payloads, and execution-local artifacts.
3. Regulated decisions are not yet explained through a replayable negotiation contract.
4. Platform teams cannot tune routing policy without touching workflow-specific logic.

The result is avoidable variance in task outcomes, weak comparability across agents, and incomplete decision lineage for high-stakes work.

## 2. Outcome

Ship a platform-level orchestration substrate that gives Helix OS:

1. A standard intent and bid protocol for inter-agent negotiation.
2. A governed shared-memory substrate for replay, retrieval, and lineage.
3. An economic routing layer that selects execution paths using explicit policy and calibrated tradeoffs.

This milestone is a control-plane milestone. It does not replace domain agents. It standardizes how they compete, collaborate, remember, and escalate.

## 3. Product Goals

1. Increase successful multi-agent task completion by routing intents to the best eligible agent path.
2. Reduce cost-per-successful-task through policy-bound economic selection.
3. Make every arbitration decision replayable, inspectable, and governable.
4. Provide a memory substrate that lets agents reuse prior work without leaking tenant context.

## 4. Non-Goals

1. Replace existing route-level domain UI flows.
2. Remove human review from regulated actions.
3. Introduce self-modifying autonomous planning in this phase.
4. Unify every existing persistence layer into one store.

## 5. Primary Users

### 5.1 Platform Orchestrator Agents
Need a standard way to broadcast intents, collect bids, choose winners, and escalate to human or policy review.

### 5.2 Specialist Agents
Need a contract to advertise confidence, capabilities, latency, cost, and execution constraints.

### 5.3 Governance and Compliance Operators
Need to understand why a route was chosen, what constraints were applied, and whether policy gates were respected.

### 5.4 Platform Engineers
Need tunable routing weights, observability, and testable interfaces that are not hard-coded into one workflow.

## 6. User Stories

1. As an orchestrator, I can submit a normalized intent and receive comparable bids from eligible agents.
2. As a specialist agent, I can return a standard bid that expresses expected quality, latency, cost, and risk.
3. As governance, I can prevent ineligible agents or tool chains from handling restricted intents.
4. As a reviewer, I can replay the full selection path for a sensitive decision.
5. As a platform engineer, I can change routing profiles without rewriting workflow logic.

## 7. Success Metrics

### 7.1 Primary Metrics

1. Task success rate uplift: +12% on platform benchmark suites.
2. Cost per successful task: -25% versus current orchestration baseline.
3. P95 orchestration overhead: <= 600ms for negotiation plus arbitration.
4. Decision replay equivalence: >= 95% for identical input, policy, and seed.

### 7.2 Secondary Metrics

1. Escalation precision: >= 85% of escalations judged necessary in audit review.
2. Memory retrieval relevance@5: >= 0.80 in human-judged review.
3. Calibration error trend: decreasing over rolling 30-day window.
4. Policy violation rate: zero high-severity violations in live routing tiers.

## 8. Functional Requirements

### 8.1 Intent Broadcast Contract

The platform must support a normalized Intent Envelope containing:

1. Intent identity: `intent_id`, `trace_id`, `tenant_id`, `workspace_id`.
2. Task metadata: `task_type`, `objective`, `risk_class`, `deadline_ms`.
3. Constraints: budget, allowed tools, required capabilities, policy profile.
4. Context references: memory pointers, artifact pointers, prior attempts.

### 8.2 Bid and Negotiation Contract

Each eligible agent must be able to respond with a Bid Envelope containing:

1. `agent_id` and advertised capability match.
2. `confidence` and `expected_quality`.
3. `estimated_latency_ms` and `estimated_cost_usd`.
4. `risk_flags`, `required_tools`, and `counter_scope` when partial execution is recommended.
5. `seed` and bid validity window for replayability.

### 8.3 Arbitration Engine

The platform must evaluate bids through:

1. Policy hard filters before scoring.
2. Deterministic weighted scoring using normalized quality, latency, cost, risk, and policy preference terms.
3. Optional top-k execution for high-uncertainty intents.
4. Explicit regret and calibration tracking after execution.

### 8.4 Shared Memory Substrate

The platform must persist:

1. Intent ledger records.
2. Bid ledger records.
3. Arbitration decisions and rationale.
4. Execution artifacts and evaluation outcomes.
5. Memory retrieval lineage, including which memory objects influenced the decision.

### 8.5 Governance and Policy Gates

The platform must enforce:

1. Capability allow-lists and deny-lists.
2. Tenant isolation and namespace boundaries.
3. Budget ceilings and risk ceilings.
4. Explicit human-review requirements for selected task classes.

### 8.6 Observability and Evaluation

The platform must emit structured events for:

1. intent creation
2. bid receipt
3. policy block
4. arbitration completion
5. execution start and finish
6. escalation trigger
7. evaluation and calibration update

## 9. Non-Functional Requirements

1. Availability: 99.9% orchestration API SLO.
2. Throughput: support 200 intents/min baseline per tenant shard.
3. Security: encryption in transit and at rest, tenant-scoped memory access, signed audit traces.
4. Idempotency: duplicate intent submission must not create divergent arbitration state.
5. Explainability: every winner decision must include a machine-readable rationale bundle.

## 10. Decision Model

The first live routing implementation uses a deterministic weighted score after policy filtering:

$$
Score_i = w_q \cdot \hat{Q}_i - w_l \cdot \hat{L}_i - w_c \cdot \hat{C}_i - w_r \cdot \hat{R}_i + w_p \cdot \hat{P}_i
$$

Where:

1. $\hat{Q}_i$ is calibrated expected quality.
2. $\hat{L}_i$ is normalized latency cost.
3. $\hat{C}_i$ is normalized monetary cost.
4. $\hat{R}_i$ is normalized execution risk.
5. $\hat{P}_i$ is policy-aligned preference bonus.

Initial weight sets are profile-driven rather than tenant-authored:

1. `quality_first`
2. `latency_critical`
3. `cost_guarded`
4. `regulated_high_assurance`

## 11. Rollout Phases

### Phase 0: Instrumentation Baseline

Deliver:

1. event schema
2. passive logging hooks
3. initial replay identifiers

Exit gate:

1. 95% event completeness across benchmark flows

### Phase 1: Shadow Negotiation

Deliver:

1. intent broadcast
2. bid collection
3. shadow arbitration
4. simulated regret reporting

Exit gate:

1. median simulated regret <= 0.08

### Phase 2: Low-Risk Live Routing

Deliver:

1. policy-bound winner selection
2. budget-aware live routing for low-risk classes
3. arbitration inspection UI and logs

Exit gate:

1. no P1 governance incidents
2. >= 8% cost reduction in eligible traffic

### Phase 3: Adaptive Routing and Calibration

Deliver:

1. post-task evaluator loop
2. calibration updates
3. top-k execution for high-uncertainty tasks

Exit gate:

1. +12% success uplift
2. stable or improving calibration error

### Phase 4: Regulated Workflow Expansion

Deliver:

1. high-assurance policy profiles
2. required human approvals
3. replay-grade evidence packet export

Exit gate:

1. audit signoff for selected regulated workflows

## 12. Risks and Mitigations

1. Confidence inflation by agents.
Mitigation: reliability scoring, calibration penalties, and post-hoc regret audits.

2. Cost optimization reducing quality.
Mitigation: policy minimum quality thresholds and high-assurance routing profiles.

3. Memory leakage across tenants.
Mitigation: strict namespace enforcement and signed access context on retrieval.

4. Arbitration overhead harming UX.
Mitigation: bounded bid windows, fast-path cache priors, and top-k only for eligible classes.

## 13. Open Questions

1. When should tenants be allowed to override routing profiles?
2. Which task classes require human review regardless of score?
3. What replay fidelity standard is required before regulated rollout?
4. How should duplicated cost be capped for top-k execution under burst load?

## 14. Acceptance Criteria

1. A standard intent, bid, and arbitration schema exists and is versioned.
2. A deterministic winner-selection engine runs behind policy pre-checks.
3. Shared memory persists replay-grade lineage for negotiation decisions.
4. Observability surfaces quality, cost, latency, regret, and calibration metrics.
5. Shadow-to-live promotion gates are documented and measurable.
6. Sensitive decisions can be replayed with a complete rationale packet.