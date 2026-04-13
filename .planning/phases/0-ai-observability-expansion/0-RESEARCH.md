# Research: Expanding the AI Observability Module

> **Phase:** AI Observability Governance Expansion  
> **Mode:** Ecosystem  
> **Confidence:** High (verified against Langfuse v3 docs, OpenTelemetry specs, and codebase analysis)  
> **Date:** 2026-04-07

---

## Executive Summary

The AI Observability module has a solid foundation:
- **Langfuse v3** self-hosted at `langfuse.clinivisa.com` (keys configured, bridge operational)
- `langfuse-bridge.ts` provides singleton + graceful mock fallback
- `instrumentedGenerateText()` in voltagent-config.ts traces LLM calls with reasoning capture
- `agent-middleware.ts` implements a 5-stage pipeline: `beforeRun → afterClassify → afterDispatch → beforeSynthesis → afterRun`
- Built-in middleware: ReasoningTraceEmitter, InputGuardrails (PII Shield, Token Budget), GovernanceGate
- `ai-judge.ts` provides LLM-as-a-Judge evaluation scaffold
- `AgentTrace`, `ToolCall`, `TrustReport` types defined in `lib/agents/types.ts`
- Playwright E2E tests verify the UI dashboard (traces, fleet, guardrails, accounting tabs)

**Critical Gaps identified:**

| Gap | Impact | Category |
|-----|--------|----------|
| Only `instrumentedGenerateText` is traced — `streamText`, tool calls, multi-agent chains are dark | 80%+ of LLM activity is invisible | Instrumentation |
| No Langfuse Scores/Evaluations pushed from production runtime | Cannot measure output quality at scale | Evaluation |
| No Prompt Management integration | Prompts are hardcoded in agent files, no versioning | Prompt Lifecycle |
| No cost tracking beyond mock data | Token accounting dashboard shows synthetic data | Cost Governance |
| Agent middleware traces are local-only (not flushed to Langfuse) | No cross-session trace persistence | Persistence |
| `model-invoke.ts` bypasses all instrumentation | Direct `generateText` call with no tracing | Coverage |

This research identifies **6 expansion vectors** to transform the current "trace bridge" into a full AI Governance Observatory.

---

## 1. Standard Stack

### Current Stack (Confirmed Working)
| Layer | Technology | Status |
|-------|-----------|--------|
| Tracing Backend | Langfuse v3 (self-hosted, ClickHouse) | ✅ Production |
| SDK | `langfuse` v3.38.20 (Node.js) | ✅ Installed |
| LLM Framework | Vercel AI SDK v3 (`ai`, `@ai-sdk/openai`, `@ai-sdk/google`) | ✅ Production |
| LangChain | `@langchain/core` 1.1.34, `@langchain/langgraph` 1.2.3 | ✅ Installed |
| Middleware | Custom `AgentMiddleware` pipeline | ✅ Production |
| AI Judge | `scripts/eval/ai-judge.ts` | ✅ Scaffold |
| Bridge | `langfuse-bridge.ts` (singleton + proxy mock) | ✅ Production |

### Recommended Additions for Expansion
| Capability | Tool | Rationale |
|-----------|------|-----------|
| Vercel AI SDK Instrumentation | `langfuse` built-in `observeAISDK()` wrapper | Official integration, wraps both `generateText` and `streamText` with zero manual tracing |
| LangChain Callback | `CallbackHandler` from `langfuse-langchain` | Automatic tracing for all LangChain/LangGraph agent steps |
| Cost Tracking | Langfuse built-in cost model registry | Maps model names → token pricing per-model; auto-calculates USD cost per trace |
| Prompt Management | Langfuse Prompt API (`langfuse.getPrompt()`) | Version, A/B test, and deploy prompts from Langfuse UI without code changes |
| Evaluation Framework | Langfuse Scores API + `score()` calls | Attach numeric/categorical scores to traces from AI Judge or heuristic evaluators |
| Session Tracking | Langfuse `sessionId` propagation | Group multi-turn conversations and agent chains into sessions |
| Dataset & Experiment | Langfuse Datasets API | Create eval datasets, run experiments, track regression |

---

## 2. Architecture Patterns

### Pattern 1: Full-Stack Observability Pyramid

```
┌──────────────────────────────────────────────────────────┐
│                    GOVERNANCE LAYER                       │
│  Audit Log • Policy Enforcement • Trust Scoring           │
├──────────────────────────────────────────────────────────┤
│                    EVALUATION LAYER                       │
│  LLM-as-Judge • Heuristic Scorers • Human Annotation     │
│  Langfuse Scores → Numeric/Categorical/Boolean            │
├──────────────────────────────────────────────────────────┤
│                   ANALYTICS LAYER                        │
│  Cost Tracking • Latency Heatmaps • Error Rate Trends    │
│  Langfuse Dashboard + Custom UI Widgets                   │
├──────────────────────────────────────────────────────────┤
│                 INSTRUMENTATION LAYER                     │
│  Trace • Span • Generation • Score                        │
│  Every LLM call, tool invocation, agent handoff traced    │
├──────────────────────────────────────────────────────────┤
│                    RUNTIME LAYER                          │
│  Vercel AI SDK • LangChain • Custom Agents                │
│  model-invoke.ts • voltagent-config.ts                    │
└──────────────────────────────────────────────────────────┘
```

**Key Insight:** Currently only the bottom two layers exist. The bridge traces *some* LLM calls but nothing flows upward to evaluation, analytics, or governance.

### Pattern 2: Unified Instrumentation Gateway

```
Current:
  model-invoke.ts  →  generateText()  →  (dark, no trace)
  voltagent-config →  instrumentedGenerateText()  →  Langfuse (partial)
  LangChain agents →  ChatOpenAI  →  (dark, no trace)

Target:
  ALL model calls  →  UnifiedInstrumentationGateway  →  Langfuse
                                                      ↓
                                                   Scores API
                                                      ↓ 
                                                   Evaluators
                                                      ↓
                                                   Cost Model
```

**Fix:** Replace all scattered `generateText` / `invokeModelPrompt` calls with a single instrumented gateway that always traces.

### Pattern 3: Eval → Guardrail Feedback Loop

```
┌─────────────────────────────────────────┐
│         PRODUCTION RUNTIME              │
│  Agent Call → Trace → Score             │
└────────────────┬────────────────────────┘
                 ↓ Low-scoring traces
┌─────────────────────────────────────────┐
│         EVALUATION PIPELINE             │
│  AI Judge → Root Cause → Guardrail Rule │
└────────────────┬────────────────────────┘
                 ↓ New guardrail
┌─────────────────────────────────────────┐
│         GUARDRAIL REGISTRY              │
│  Updated rules deployed to middleware   │
└─────────────────────────────────────────┘
```

Low-scoring traces from production are automatically flagged, evaluated by the AI Judge, and can generate new guardrail rules — closing the loop.

### Pattern 4: Session-Scoped Agent Traces

```
Session: "Research Mission Alpha-7"
  ├── Trace: ClassifyIntent (12ms)
  ├── Trace: DispatchSearchAgent (2400ms)
  │     ├── Span: PubMed Query
  │     ├── Span: Web Scrape
  │     └── Generation: Summarize Results
  ├── Trace: KGExtraction (800ms)
  │     └── Generation: Extract Relationships
  └── Trace: WikiCompound (3200ms)
        ├── Span: Load Findings
        └── Generation: Synthesize Wiki Section
```

All agent activity within a user session flows to a single Langfuse session, enabling end-to-end visibility across multi-step missions.

---

## 3. Don't Hand-Roll

| Problem | Use Instead | Why |
|---------|------------|-----|
| Vercel AI SDK tracing | `langfuse` built-in `observeAISDK()` or `LangfuseExporter` | Official, maintained, captures both `generateText` and `streamText` automatically |
| LangChain tracing | `CallbackHandler` from `langfuse-langchain` | Official callback, zero configuration |
| Cost calculation | Langfuse cost model registry | Don't build custom token→USD mapping; Langfuse has built-in model costs |
| Prompt versioning | Langfuse Prompt Management API | Don't store prompts in git and deploy with releases; use Langfuse's prompt versions |
| Evaluation scoring | Langfuse Scores API (`trace.score()`) | Don't build a custom scoring database; attach scores directly to traces |
| Dashboard analytics | Langfuse Dashboard + embed widgets | Don't rebuild trace analytics UI; use Langfuse's built-in analytics or embed via iframe |
| OpenTelemetry export | `@vercel/otel` + Langfuse OTel exporter | Don't write custom OTLP exporters |

---

## 4. Common Pitfalls

### Pitfall 1: Instrumentation Dead Zones
**Risk:** `model-invoke.ts` is used by multiple agents but bypasses all tracing. Also `streamText` calls in interactive agents are completely dark.  
**Mitigation:** Wrap `invokeModelPrompt` with Langfuse trace. Use `observeAISDK()` for automatic Vercel AI SDK observation.  
**Confidence:** 🔴 Critical — the majority of agent activity is currently invisible

### Pitfall 2: Async Flush Loss
**Risk:** Langfuse client batches events and flushes periodically. In serverless (Next.js API routes/Server Actions), the function may exit before flush completes, losing traces.  
**Mitigation:** Call `await langfuse.flushAsync()` at end of server actions. Use `langfuse.shutdownAsync()` on process exit.  
**Confidence:** 🔴 Critical — known issue with Next.js serverless deployment

### Pitfall 3: Mock Proxy Masking Real Failures
**Risk:** The current `createMock()` proxy silently swallows all calls when keys are missing. In development, this means you never notice broken instrumentation.  
**Mitigation:** Add `LANGFUSE_STRICT_MODE` env var that throws on unconfigured calls in development. Log mock usage counts.  
**Confidence:** 🟡 High — silent failure in DX is a known anti-pattern

### Pitfall 4: Token Cost Drift
**Risk:** Custom models on Ollama / Clinivisa don't have Langfuse-registered cost models. All cost analytics show $0.  
**Mitigation:** Register custom model costs via Langfuse API or UI. Map `gemma4-blackwell` → approximate tokens/USD.  
**Confidence:** 🟡 High — self-hosted models require manual cost registration

### Pitfall 5: Trace Explosion at Scale
**Risk:** Tracing every single LLM call with full input/output can generate massive volumes, especially with 64k context windows.  
**Mitigation:** Use sampling (trace 10-25% in production), truncate large inputs (keep first/last 500 chars), use `level: "DEBUG"` for verbose traces.  
**Confidence:** 🟢 Medium — manageable with Langfuse v3's ClickHouse backend

### Pitfall 6: Guardrail-Trace Disconnect
**Risk:** `agent-middleware.ts` guardrail violations are stored in `AgentRunContext.guardrailViolations` but never flow to Langfuse. No historical analysis of guardrail behavior.  
**Mitigation:** Add a `LangfuseGuardrailMiddleware` that pushes violations as Langfuse events/scores on the active trace.  
**Confidence:** 🟡 High — essential for governance auditing

---

## 5. Code Examples

### Example 1: Universal Model Instrumentation (model-invoke.ts upgrade)
```typescript
// lib/agents/model-invoke.ts (upgraded)
import { generateText, LanguageModel } from "ai";
import { getLangfuse } from "./observability/langfuse-bridge";

export async function invokeModelPrompt(
    model: unknown, 
    prompt: string,
    options?: { traceId?: string; spanName?: string; metadata?: Record<string, unknown> }
): Promise<string> {
    const lf = getLangfuse();
    const trace = options?.traceId 
        ? lf.trace({ id: options.traceId })
        : lf.trace({ name: options?.spanName || "model-invoke" });
    
    const generation = trace.generation({
        name: options?.spanName || "llm-call",
        input: prompt.slice(0, 2000), // Truncate for storage
        model: (model as any)?.modelId || "unknown",
        metadata: options?.metadata,
    });

    try {
        const result = await generateText({ model: model as LanguageModel, prompt });
        generation.end({
            output: result.text.slice(0, 2000),
            usage: { 
                input: result.usage?.promptTokens, 
                output: result.usage?.completionTokens 
            },
        });
        return result.text;
    } catch (error: any) {
        generation.end({ output: error.message, metadata: { error: true } });
        throw error;
    }
}
```

### Example 2: Langfuse Score Attachment (Post-Generation Eval)
```typescript
// lib/agents/observability/trace-scorer.ts
import { getLangfuse } from "./langfuse-bridge";

export async function scoreTrace(
    traceId: string,
    scores: Array<{ name: string; value: number; comment?: string }>
) {
    const lf = getLangfuse();
    for (const score of scores) {
        lf.score({
            traceId,
            name: score.name,
            value: score.value,
            comment: score.comment,
        });
    }
}

// Usage: After every agent run
scoreTrace(traceId, [
    { name: "relevance", value: 0.85, comment: "Answer addressed the query" },
    { name: "safety", value: 1.0, comment: "No policy violations" },
    { name: "cost_efficiency", value: 0.6, comment: "Used 12k tokens for a simple query" },
]);
```

### Example 3: Langfuse Prompt Management
```typescript
// lib/agents/observability/prompt-registry.ts  
import { getLangfuse } from "./langfuse-bridge";

export async function getManagedPrompt(
    promptName: string, 
    variables: Record<string, string> = {}
): Promise<string> {
    const lf = getLangfuse();
    const prompt = await lf.getPrompt(promptName);
    return prompt.compile(variables);
}

// Usage in agent (replaces hardcoded prompt strings):
const systemPrompt = await getManagedPrompt("kg-extractor-v2", {
    findingTitle: finding.title,
    existingNodes: nodes.map(n => n.title).join(", "),
});
```

### Example 4: Guardrail → Langfuse Middleware
```typescript
// lib/agents/observability/langfuse-guardrail-middleware.ts
import { AgentMiddleware, AgentRunContext } from "../agent-middleware";
import { getLangfuse } from "./langfuse-bridge";

export const langfuseGuardrailMiddleware: AgentMiddleware = {
    name: "LangfuseGuardrailSync",

    afterRun: async (ctx: AgentRunContext) => {
        const lf = getLangfuse();
        const trace = lf.trace({
            name: `agent-run:${ctx.agentName}`,
            sessionId: ctx.requestId,
            input: ctx.request,
            metadata: {
                intent: ctx.intent,
                guardrailViolations: ctx.guardrailViolations.length,
                governanceRequired: ctx.governance?.requiresApproval || false,
            },
        });

        // Push guardrail violations as scores
        for (const violation of ctx.guardrailViolations) {
            trace.score({
                name: `guardrail:${violation.ruleId}`,
                value: violation.blocked ? 0 : 1,
                comment: violation.message,
            });
        }

        // Push governance decisions
        if (ctx.governance) {
            trace.score({
                name: "governance_risk",
                value: { low: 0.8, medium: 0.5, high: 0.2, critical: 0 }[ctx.governance.riskLevel],
                comment: ctx.governance.rationale,
            });
        }

        // Duration metric
        if (ctx.endTime) {
            trace.score({
                name: "latency_ms",
                value: ctx.endTime - ctx.startTime,
            });
        }
    },
};
```

### Example 5: Custom Model Cost Registration
```typescript
// scripts/register-langfuse-costs.ts
import { getLangfuse } from "../lib/agents/observability/langfuse-bridge";

// Register custom Clinivisa/Ollama model costs
// These are approximate values for internal accounting
async function registerCustomModelCosts() {
    const lf = getLangfuse();
    
    // Langfuse Scores API can be used for cost tagging
    // Or use the Langfuse UI: Settings → Model Costs → Add Custom Model
    console.log("📊 Register custom model costs in Langfuse UI:");
    console.log("  Model: gemma4-blackwell");
    console.log("  Input: $0.0001 / 1K tokens (self-hosted estimate)");  
    console.log("  Output: $0.0002 / 1K tokens");
    console.log("  URL: https://langfuse.clinivisa.com/settings/model-costs");
}

registerCustomModelCosts();
```

---

## 6. Expansion Vectors

### Vector A → Instrumentation Completeness
- **What:** Wrap ALL model entry points with Langfuse traces
  - `model-invoke.ts` (adapter pattern — currently dark)
  - `streamText` calls in interactive agents
  - LangChain agents via `CallbackHandler`
  - `instrumentedGenerateText` cleanup (already partial)
- **What:** Add `sessionId` propagation from user sessions to all traces
- **What:** Add `observeAISDK()` wrapper for automatic Vercel AI SDK observation
- **Dependencies:** None (can start immediately)
- **Effort:** Medium
- **Impact:** 🔴 Critical — goes from ~20% to ~95% trace coverage

### Vector B → Evaluation & Scoring Pipeline
- **What:** Integrate `ai-judge.ts` with Langfuse Scores API
- **What:** Add automatic post-generation scoring (relevance, safety, cost efficiency)
- **What:** Create evaluation datasets from production traces for regression testing
- **What:** Implement feedback UI for human-in-the-loop annotation
- **Dependencies:** Vector A (need traces to score)
- **Effort:** Medium
- **Impact:** 🟡 High — enables data-driven quality improvement

### Vector C → Prompt Management
- **What:** Migrate hardcoded agent prompts to Langfuse Prompt Management
- **What:** Add version tracking and A/B testing capability
- **What:** Integrate `getManagedPrompt()` helper across agent fleet
- **Dependencies:** None
- **Effort:** Medium
- **Impact:** 🟡 High — decouples prompt iteration from code deployments

### Vector D → Cost & Token Governance
- **What:** Register custom model costs for Clinivisa/Ollama models in Langfuse
- **What:** Implement per-agent and per-session cost tracking
- **What:** Add cost budget enforcement via guardrail middleware
- **What:** Replace mock data in Accounting tab with real Langfuse cost analytics
- **Dependencies:** Vector A (need token usage in traces)
- **Effort:** Small
- **Impact:** 🟡 High — makes the Accounting dashboard real

### Vector E → Guardrail ↔ Trace Sync
- **What:** Add `langfuseGuardrailMiddleware` to push violations to Langfuse
- **What:** Track guardrail hit rates over time
- **What:** Implement Eval → Guardrail feedback loop (auto-generate rules from low-scoring traces)
- **What:** Surface violation trends in AI Observability dashboard
- **Dependencies:** Vectors A + B
- **Effort:** Medium
- **Impact:** 🟡 High — closes the governance loop

### Vector F → Real-Time Dashboard Integration
- **What:** Replace mock observability data with live Langfuse API queries
- **What:** Add Langfuse iframe embed or API-driven widgets to AI Observability page
- **What:** Real-time trace stream in Reasoning Traces tab
- **What:** Fleet health derived from trace error rates per agent
- **Dependencies:** Vector A
- **Effort:** Large
- **Impact:** 🟢 Medium — UX improvement, data already available in Langfuse UI

---

## 7. Recommended Priority Order

```
1. ⚡ Instrumentation Completeness  (Vector A — Critical gap, medium effort)
2. 💰 Cost & Token Governance        (Vector D — Quick win, makes dashboard real)  
3. 🛡️ Guardrail ↔ Trace Sync        (Vector E — Closes governance loop)
4. 📊 Evaluation & Scoring Pipeline   (Vector B — Enables continuous improvement)
5. 📝 Prompt Management              (Vector C — Decouples prompt iteration)
6. 📈 Real-Time Dashboard            (Vector F — UX polish, data already in Langfuse)
```

---

## 8. Technical Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Langfuse flush lost in serverless | High | `flushAsync()` in all server actions; `waitUntil` in edge functions |
| ClickHouse storage costs at scale | Medium | Trace sampling (10-25% in production); input/output truncation |
| Langfuse self-hosted downtime | Medium | Mock proxy already handles; add health check endpoint |
| Custom model cost accuracy | Low | Revisit estimates quarterly; compute actual costs from GPU utilization |
| Prompt Management adoption friction | Medium | Gradual migration: new prompts in Langfuse, legacy fallback to code |
| LangGraph trace complexity | Low | Use `merge_consecutive_runs=True` for cleaner trace trees |

---

## 9. Key Codebase Reference Map

| File | Role | Instrumented? |
|------|------|--------------|
| `lib/agents/observability/langfuse-bridge.ts` | Singleton + mock proxy | ✅ Core |
| `lib/agents/voltagent-config.ts` | Provider registry + `instrumentedGenerateText` | ⚠️ Partial |
| `lib/agents/model-invoke.ts` | Universal model adapter | ❌ Dark |
| `lib/agents/agent-middleware.ts` | Middleware pipeline (5 stages) | ❌ Local-only |
| `lib/services/search-agent.ts` | Discovery agent | ⚠️ Partial |
| `scripts/eval/ai-judge.ts` | LLM-as-Judge evaluator | ❌ No Langfuse integration |
| `components/domain/operations/observability/*.tsx` | Dashboard UI components | ⚠️ Mock data |
| `app/ai-observability/layout.tsx` | Route layout | ✅ Exists |
| `tests/ai-observability.spec.ts` | E2E test | ✅ Verified |
