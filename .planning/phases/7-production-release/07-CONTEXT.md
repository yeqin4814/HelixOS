# Phase 7: Production Release & Performance Audit - Context

**Gathered:** 2026-05-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Close Milestone 2 by turning existing notebook validation and operator health checks into a production-ready release baseline. This phase is infrastructure-heavy: validate the live `/notebook` workflow, expose an operator-readable SLO view from `/api/health`, and publish the baseline and recovery guidance in planning and runbook artifacts.

</domain>

<decisions>
## Implementation Decisions

### Release Baseline
- Use the existing `/api/health` surface as the operator entrypoint instead of creating a new dashboard in this phase.
- Add an SLO-aware health mode so release checks can report latency budget status, worst observed subsystem latency, and failing checks.
- Keep the first latency budget simple and explicit: default to a 2000ms release threshold for the deep health probe.

### Verification Contract
- Treat the live `/notebook` route as the canonical notebook workflow; legacy `/research-notebook` and `/evidence-center/notebook` paths are out of contract.
- Reuse the repo-standard demo unlock keys in Playwright (`helix_session_unlocked`, `helix_demo_role`, `HELIX_DISABLE_HEARTBEAT`) for notebook release verification.
- Verify notebook creation plus cross-tab persistence across Discover, Review, and Synthesize as the release smoke contract.

### Claude's Discretion
Minor threshold tuning and report formatting remain at Claude's discretion as long as the health contract stays backward-compatible and the verification suite targets the live notebook route.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/health.ts` already performs shallow and deep subsystem checks and caches deep results.
- `app/api/health/route.ts` is the public operator entrypoint for health status.
- `docs/runbook.md` already documents health probes and on-call recovery procedures.
- `tests/e2e/research-screening.spec.ts` already proves the live `/notebook` auth-unlock and tab contract.

### Established Patterns
- Production validation uses focused Vitest and Playwright slices rather than broad all-repo test runs.
- Playwright notebook tests self-authorize via local storage before navigation.
- Operator docs live in `docs/runbook.md`, while phase execution evidence lives under `.planning/phases/`.

### Integration Points
- `lib/health.ts` feeds `/api/health` and is the lowest-cost point to expose release SLO data.
- `tests/research-notebook-verification.test.ts` is the canonical notebook production-verification surface to refresh.
- `.planning/ROADMAP.md` and `.planning/STATE.md` are the controlling progress artifacts that must be updated when Phase 7 completes.

</code_context>

<specifics>
## Specific Ideas

Continue with TDD: add the SLO contract in unit tests first, then wire the route, then validate live over HTTP and Playwright against `/notebook`.

</specifics>

<deferred>
## Deferred Ideas

- Bulk 50+ document ingestion stress tests.
- Dedicated operator observability dashboard beyond `/api/health`.
- Rich percentile history or long-window latency storage for the health endpoint.

</deferred>