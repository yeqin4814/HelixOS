# Phase 8 Research: Safety Foundation & Data Contracts

## Summary

Safety should be implemented as a distinct Helix OS bounded context that reuses the platform's evidence, audit, and persona-gating substrate. The existing codebase already contains strong patterns for literature discovery, citation-linked AI drafting, split-pane workspaces, and immutable audit logging. What does not exist yet is the PV-specific domain model, scoring pipeline, export service, and role model.

## Confirmed Reuse Points

### Frontend
- `app/notebook/page.tsx` and `components/features/research-notebook/layout/ResearchWorkspace.tsx` provide the best reusable workspace shell.
- `components/features/research-notebook/synthesis/WikiSectionCard.tsx` and `ReferencePanel.tsx` provide the best citation-first provenance UI pattern.
- `app/triage-hub/page.tsx` provides the best queue-first split-pane interaction pattern.

### Backend
- `app/api/protocol/discovery/search/route.ts` provides a starting PubMed retrieval path.
- `lib/actions/research/synthesis-agent-actions.ts` provides the best existing summary-generation contract for reasoning, confidence, and source citations.
- `app/api/agents/semantic/audit/route.ts` and `packages/core/agents/src/semantic/audit-service.ts` provide the current immutable audit substrate.
- `packages/core/auth/src/route-security.ts` provides the route-gating pattern to follow.

## Confirmed Gaps

- no Safety domain entities or repositories yet
- no FAERS import/version model yet
- no PV scoring service yet
- no PV-specific reviewer roles yet
- no server-side reviewer export pipeline yet

## Planning Implication

Phase 8 should not attempt to build the full Safety workflow. It should establish the bounded context, route shell, roles, API contracts, and audit foundations that later phases can extend without architectural rework.
