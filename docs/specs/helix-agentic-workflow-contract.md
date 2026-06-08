# Helix Agentic Workflow Contract

## Purpose
Define a shared, cross-module contract for machine-speed governed workflows in Helix OS.

## Contract Overview
Each governed flow must expose five stages in order:
1. Request
2. Determination
3. Provision
4. Action
5. Proof

## Stage Definitions

### 1. Request
Inputs:
- Intent statement
- Acting-for identity
- Scope context (domain, region, dataset)
Outputs:
- Normalized request payload
- Request id

### 2. Determination
Inputs:
- Request payload
- Policy metadata
- Risk metadata
Outputs:
- Decision outcome: allow, conditional, deny
- Decision rationale
- Guardrail findings

### 3. Provision
Inputs:
- Determination outcome
Outputs:
- Scoped and time-bound access artifact
- TTL
- Revocation condition

### 4. Action
Inputs:
- Provisioned access artifact
Outputs:
- Executed operation log
- Result summary

### 5. Proof
Inputs:
- Full stage trace
Outputs:
- Audit packet
- Human-readable explanation
- Export payload

## Required Identity Model
Every workflow event must bind:
1. Human principal (acting for)
2. Agent principal (executed by)
3. Purpose/intent context

## Required Policy Model
Expose policy decisions using four explicit verbs:
1. Grant: path to access
2. Guard: mandatory eligibility
3. Protect: masking/restriction
4. Reveal: precise exception

## Required UI Blocks
1. Top shell chips:
- Platform verb
- Scope
- Severity
- Queue state
2. Stage index rail:
- Ordered stages
- Current stage highlight
3. Context card:
- Human id
- Agent id
- Policy bundle version
- Trace id
4. Evidence card:
- Outcome
- Applied controls
- Export action

## Escalation Contract
If determination is not low risk:
1. Route to human review queue.
2. Show structured recommendation.
3. Capture reviewer decision and reason.

## Observability Contract
For each request id, record:
1. Timestamp per stage
2. Decision latency
3. Policy versions used
4. Access TTL and revocation events
5. Final evidence packet id

## Error and Recovery Contract
1. Determination timeout:
- fail closed with explicit reason
2. Provision failure:
- rollback and route to review
3. Action failure:
- preserve audit trace and retry controls

## UX Acceptance Criteria
1. Stage progression visible at all times.
2. Decision rationale visible without navigation.
3. Exportable proof available in the same workspace.
4. Dual identity and intent visible in all high-risk states.
