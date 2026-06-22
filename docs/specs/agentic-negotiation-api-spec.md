# Agentic Negotiation API and Shared Memory Contract

## Purpose

Define the API-first implementation contract for Helix OS agentic negotiation, shared memory, and economic routing.

This document is the technical companion to [M7-AGENTIC-NEGOTIATION-MEMORY-ROUTING-PRD.md](../../.planning/milestones/M7-AGENTIC-NEGOTIATION-MEMORY-ROUTING-PRD.md).

## 1. Scope

This spec covers:

1. intent submission and retrieval
2. bid submission and collection
3. arbitration decision retrieval
4. shared memory read and write contracts
5. event schema for observability and replay
6. validation and rollout test expectations

This spec does not define UI composition details.

## 2. Design Principles

1. Deterministic before adaptive.
2. Policy filters before economic scoring.
3. Replayable traces over opaque agent selection.
4. Tenant-safe memory retrieval by default.
5. Version every public or semi-public contract.

## 3. Domain Objects

### 3.1 Intent Envelope

```json
{
  "version": "1.0",
  "intent_id": "uuid",
  "trace_id": "trace-uuid",
  "tenant_id": "tenant-a",
  "workspace_id": "workspace-b",
  "task_type": "cohort_extraction",
  "objective": "Extract and structure protocol criteria",
  "risk_class": "moderate",
  "deadline_ms": 4000,
  "constraints": {
    "budget_usd_max": 0.15,
    "policy_profile": "regulated_high_assurance",
    "allowed_tools": ["extractCohortCriteria"],
    "required_capabilities": ["protocol_nlp", "criteria_structuring"]
  },
  "context_refs": [
    "mem://intent/prev-123",
    "artifact://protocol-upload/456"
  ],
  "submitted_by": {
    "actor_type": "agent",
    "actor_id": "protocol-orchestrator"
  }
}
```

Validation rules:

1. `version`, `intent_id`, `tenant_id`, `task_type`, `objective`, and `constraints` are required.
2. `deadline_ms` must be positive and bounded by platform policy.
3. `risk_class` must be one of `low`, `moderate`, `high`, `regulated`.
4. `allowed_tools` and `required_capabilities` may be empty, but must be arrays if present.

### 3.2 Bid Envelope

```json
{
  "version": "1.0",
  "intent_id": "uuid",
  "agent_id": "protocol-orchestrator-v2",
  "confidence": 0.84,
  "expected_quality": 0.81,
  "estimated_latency_ms": 1250,
  "estimated_cost_usd": 0.07,
  "risk_flags": [],
  "required_tools": ["extractCohortCriteria"],
  "counter_scope": null,
  "seed": "s-29343",
  "valid_until_ms": 1718891111222,
  "explanation_digest": "Uses persisted artifact first and fallback heuristic second."
}
```

Validation rules:

1. `confidence` and `expected_quality` must be in `[0, 1]`.
2. `estimated_latency_ms` and `estimated_cost_usd` must be non-negative.
3. `valid_until_ms` must be later than bid receipt time.
4. `required_tools` must be policy-compatible with the intent.

### 3.3 Arbitration Decision

```json
{
  "version": "1.0",
  "intent_id": "uuid",
  "winner_agent_id": "protocol-orchestrator-v2",
  "routing_mode": "single_winner",
  "ranked_candidates": [
    {"agent_id": "protocol-orchestrator-v2", "score": 0.72},
    {"agent_id": "general-reasoner-v1", "score": 0.66}
  ],
  "weights": {
    "w_q": 0.45,
    "w_l": 0.20,
    "w_c": 0.15,
    "w_r": 0.15,
    "w_p": 0.05
  },
  "policy_checks": [
    "pass:capability",
    "pass:risk",
    "pass:budget"
  ],
  "decision_rationale": "Highest expected quality under latency and budget constraints.",
  "replay_fingerprint": "sha256:..."
}
```

## 4. Shared Memory Objects

### 4.1 Memory Record

```json
{
  "memory_id": "mem-uuid",
  "version": "1.0",
  "tenant_id": "tenant-a",
  "namespace": "agentic-negotiation",
  "object_type": "intent_summary",
  "title": "Protocol extraction retry baseline",
  "body": "Prior run succeeded when persisted criteria were absent but fallback text was available.",
  "source_refs": ["intent://uuid", "decision://uuid"],
  "tags": ["protocol", "fallback", "criteria"],
  "ttl_policy": "30d",
  "visibility": "tenant_private",
  "created_at": "2026-06-20T00:00:00Z"
}
```

Required constraints:

1. All memory reads must be tenant-scoped.
2. `object_type` must be from a versioned enum.
3. Any memory object used in arbitration must be linked in retrieval lineage.

## 5. HTTP Surface

All endpoints are internal authenticated platform endpoints under `/api/agents/orchestration`.

### 5.1 Submit Intent

`POST /api/agents/orchestration/intents`

Purpose:

1. create a new intent
2. persist initial ledger row
3. enqueue negotiation

Response:

```json
{
  "intent_id": "uuid",
  "status": "queued",
  "accepted_at": "2026-06-20T00:00:00Z"
}
```

Errors:

1. `400` invalid payload
2. `403` policy profile not allowed
3. `409` duplicate active intent id

### 5.2 Get Intent

`GET /api/agents/orchestration/intents/:intentId`

Returns intent payload, status, linked bids, and final decision reference.

### 5.3 Submit Bid

`POST /api/agents/orchestration/intents/:intentId/bids`

Purpose:

1. accept a bid from an eligible agent
2. validate timing, policy compatibility, and shape

Errors:

1. `400` invalid bid
2. `403` ineligible agent or tool mismatch
3. `410` bid window expired

### 5.4 List Bids

`GET /api/agents/orchestration/intents/:intentId/bids`

Returns accepted and rejected bids with rejection reasons for audit users.

### 5.5 Get Arbitration Decision

`GET /api/agents/orchestration/intents/:intentId/decision`

Returns the full decision record and replay fingerprint.

### 5.6 Search Shared Memory

`POST /api/agents/orchestration/memory/search`

Request:

```json
{
  "tenant_id": "tenant-a",
  "query": "protocol fallback extraction",
  "namespace": "agentic-negotiation",
  "limit": 5,
  "filters": {
    "tags": ["protocol"],
    "object_types": ["intent_summary", "evaluation_outcome"]
  }
}
```

Response includes ranked results plus retrieval metadata.

### 5.7 Write Shared Memory

`POST /api/agents/orchestration/memory`

Creates governed memory objects with TTL and visibility constraints.

### 5.8 Event Stream Export

`GET /api/agents/orchestration/intents/:intentId/events`

Returns ordered event history for replay and audit.

## 6. Arbitration Rules

Execution sequence:

1. validate intent
2. derive candidate agent set
3. apply policy pre-filters
4. collect bids until deadline or minimum quorum
5. normalize metrics
6. score bids
7. persist decision
8. dispatch execution

Tie-break order:

1. higher calibrated quality
2. lower risk
3. lower latency
4. lower cost
5. lexical `agent_id` for deterministic final tie-break

## 7. Event Contract

Every emitted event must include:

1. `event_id`
2. `event_type`
3. `intent_id`
4. `tenant_id`
5. `trace_id`
6. `timestamp`
7. `actor_type`
8. `actor_id`
9. `payload_version`

Event types:

1. `intent.created`
2. `bid.accepted`
3. `bid.rejected`
4. `policy.blocked`
5. `arbitration.completed`
6. `execution.started`
7. `execution.completed`
8. `execution.failed`
9. `memory.retrieved`
10. `evaluation.recorded`
11. `calibration.updated`

## 8. Validation Strategy

### 8.1 Unit Tests

Must cover:

1. schema validation for intent, bid, decision, and memory records
2. deterministic score calculation
3. tie-break behavior
4. policy filtering behavior
5. replay fingerprint stability

### 8.2 Integration Tests

Must cover:

1. end-to-end intent to decision flow
2. expired bid windows
3. policy-blocked agent/tool combinations
4. tenant-isolated memory search
5. top-k routing path for eligible intents

### 8.3 Evaluation Benchmarks

Must report:

1. task success
2. regret against alternative bids
3. latency overhead
4. cost per successful completion
5. calibration error over time

## 9. Rollout Flags

Suggested feature flags:

1. `agentic_negotiation_shadow_mode`
2. `agentic_negotiation_live_low_risk`
3. `agentic_negotiation_top_k`
4. `agentic_memory_write_enabled`
5. `agentic_calibration_updates_enabled`

## 10. Open Implementation Decisions

1. Whether bid collection should be synchronous request-response, queue-backed, or hybrid.
2. Which persistence layer should back replay-critical ledgers.
3. How routing profiles are configured and audited.
4. Whether arbitration explanations are stored as structured objects only or also rendered into narrative packets.