# AI Observability Infrastructure & Governance

## Phase 1: High-Fidelity Verification (Ralph Loop)
- [ ] Run `ralph.sh` to verify integration of Langfuse telemetry and AI Judge accuracy.
- [ ] Implement `tests/observability/trace-integration.test.ts` using mock Langfuse server.

## Phase 2: SOLID Infrastructure Refactoring
- [x] Integrate AI-as-a-Judge evaluation engine into universal `model-invoke.ts` gateway.
- [ ] **Refactor**: Split `observability-actions.ts` into specialized `core-actions.ts` and `governance-actions.ts`.
- [ ] **Interface**: Extract `IEvaluator` from `ai-judge.ts` to support multi-provider grading.
- [ ] **Value Objects**: Implement value objects for `TraceId`, `TokenCount`, and `CostAmount` to avoid primitive obsession.

## Phase 3: Financial & Guardrail Expansion
- [x] Connect `SystemGuardrails` to live Langfuse violation events.
- [x] Wire `CostAccounting` to real-time token expenditure curve.
- [ ] Add ROI multiplier tracking to compare human vs. autonomous processing costs.

## Phase 4: Framework Consolidation & Observability Hardening
- [ ] **Consolidation**: Migrate `EvidenceLibrarian` from LangGraph.js to Mastra workflows to unify the "Heavy Engine" architecture.
- [ ] **Consolidation**: Deprecate `LangGraph.js` dependency once librarian migration is validated.
- [ ] **Observability**: Activate `langfuseGuardrailMiddleware` in `lib/agents/agent-middleware.ts` to bridge local agent lifecycle with persistent LangFuse traces.
- [ ] **Standardization**: Ensure all Mastra workflows are shimmed via `MastraOrchestrator` to inherit global telemetry and guardrails.

## Completed
- [x] Automated trace instrumentation for all agentic LLM calls.
- [x] Background evaluation pipeline for Relevance, Accuracy, and Professionalism.
- [x] Live Telemetry Dashboard with glassmorphic aesthetics.
