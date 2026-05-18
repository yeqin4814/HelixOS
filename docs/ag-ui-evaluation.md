# AG-UI Protocol: Deep Research & HelixOS Adoption Evaluation

> **Date:** May 8, 2026 | **Subject:** AG-UI Protocol ([github.com/ag-ui-protocol/ag-ui](https://github.com/ag-ui-protocol/ag-ui)) | **Type:** Open Source Agentic Protocol Evaluation

---

## Table of Contents

1. [One-Line Definition](#one-line-definition)
2. [Vertical Analysis: Origin to Present](#vertical-analysis-origin-to-present)
3. [Horizontal Analysis: Competitive Landscape & Alternatives](#horizontal-analysis-competitive-landscape--alternatives)
4. [HelixOS-Specific Feasibility Assessment](#helixos-specific-feasibility-assessment)
5. [Implementation Roadmap: Starting from Insight Center](#implementation-roadmap-starting-from-insight-center)
6. [Sources](#sources)

---

## One-Line Definition

AG-UI is an open, event-stream-based lightweight protocol that standardizes communication between AI agents and user-facing frontend applications — in the same way HTTP defines how clients and servers talk, AG-UI defines how an agent backend talks to a user interface.

---

## Vertical Analysis: Origin to Present

### 2.1 The Problem: Why Does This Protocol Need to Exist?

Before AG-UI, every team that wanted to integrate an AI agent into a frontend application was reinventing the same wheel.

The typical pattern: pick an LLM API, write a custom SSE endpoint, parse the stream on the frontend with a `ReadableStream`, mock loading states with `setTimeout`, assemble chat history with Zustand or React state, and hope the agent doesn't fail mid-run. If the agent needs to call tools? Add another parsing layer. If you want to show the agent's "thinking"? Add more. If you need human-in-the-loop pausing, approval, or rollback? Nobody tells you how — every team figures it out independently.

This isn't an edge case. It's an industry-wide duplication of effort.

HelixOS is no exception. In `components/features/insights/insights-agent-panel.tsx`, the Insights Concierge today still connects to AI like this:

```typescript
const res = await fetch('/api/insights/orchestrate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ request: userMsg, context: { stencilId, parameters } })
});
const data = await res.json();
```

One POST request, wait for the full response, then render. No streaming, no step visibility, no tool call visualization, no transparency into the agent's execution process.

The JARVIS chat panel (`components/features/jarvis/jarvis-threads.tsx`) is even more direct: a hardcoded `setTimeout` with a mock reply.

This isn't a criticism — it's reality. Before 2023, most "AI features" were built this way. The problem is that AI agent capabilities have far outpaced the one-question-one-answer paradigm, while the communication layer hasn't kept up.

### 2.2 Origin: CopilotKit's Pragmatic DNA

AG-UI didn't emerge from academic specification — it grew out of a product company's real-world needs.

CopilotKit was created in early 2023 by Atai Barkai and Markus Ecker as a React component library with a simple goal: give web applications an out-of-the-box AI copilot panel. It succeeded — 18,000+ GitHub stars, a roster of enterprise customers.

But during large-scale production deployments, the CopilotKit team hit a fundamental problem: they were working with LangGraph (LangChain's stateful agent framework) and wanted LangGraph agent state to reflect in the frontend UI in real time. Bidirectional state sync, tool call visualization, human-in-the-loop pausing — none of these could be elegantly expressed through a REST API.

They worked with the LangGraph team to develop a communication protocol internally. It worked well. Then they realized: this protocol shouldn't belong only to CopilotKit, and shouldn't be tied only to LangGraph — it should be the industry's public infrastructure.

In May 2024, AG-UI was published as a standalone open-source protocol, extracted from the CopilotKit project, MIT-licensed, and hosted at `github.com/ag-ui-protocol/ag-ui`.

The launch positioning is worth noting: **"AG-UI is the third leg of the AI protocol stack."** This is a precise market-positioning statement. Anthropic's MCP connects agents to tools and data. Google's A2A connects agents to other agents. AG-UI specifically handles the gap between agents and user interfaces.

### 2.3 Technical Architecture: The Protocol's Core Design

AG-UI's core abstraction is remarkably concise — one line:

```typescript
type RunAgent = () => Observable<BaseEvent>
```

Any agent that can express its execution as an Observable stream of `BaseEvent` is AG-UI-compatible. Conversely, any frontend that can consume this stream can connect to any AG-UI-compatible agent.

**16 standard event types** covering the full lifecycle of agent interaction:

| Category | Events | Purpose |
|----------|--------|---------|
| Lifecycle | RunStarted / RunFinished / RunError | Agent execution start and end |
| Lifecycle | StepStarted / StepFinished | Visibility into agent internal steps |
| Text messages | TextMessageStart / Content / End | Streaming text output |
| Tool calls | ToolCallStart / Args / End / Result | Full tool call lifecycle |
| State sync | StateSnapshot / StateDelta / MessagesSnapshot | Bidirectional state synchronization |
| Reasoning | ReasoningStart / Content / End | Agent thought process visualization |
| Special | Raw / Custom | Pass-through and custom extensions |

The most elegant design is in **state management**. AG-UI uses a Snapshot-Delta pattern: an initial `StateSnapshot` establishes full state, and subsequent updates are `StateDelta` events (RFC 6902 JSON Patch format). This makes bidirectional state sync both complete and efficient.

For frontend state management, this is a natural fit — a Zustand store can directly subscribe to `StateDelta` events, apply the JSON Patch operations, and the entire flow is purely functional, testable, and replayable.

The **Interrupt mechanism** is another design highlight. When an agent reaches a decision point, it emits `RunFinished` with `outcome: { type: "interrupt", interrupts: [...] }`. The frontend pauses, renders an approval UI, and after the user acts, sends a new `RunAgentInput` containing a `resume` array to continue execution. The entire human-in-the-loop flow is defined at the protocol level.

**Transport agnosticism** is another considered design choice. AG-UI doesn't mandate SSE, WebSocket, or webhooks — as long as events reach the frontend. HelixOS can start with HTTP SSE and seamlessly switch to WebSocket later without changing any event handler code.

### 2.4 Ecosystem Growth: From CopilotKit to Industry Standard

After AG-UI launched, ecosystem adoption moved faster than most observers expected.

**Late 2024:** LangGraph and CrewAI became the first integration partners, with built-in AG-UI support. These were the most widely used agent frameworks at the time, immediately bringing a large early-adopter base.

**2025:** Microsoft, Google, and AWS announced AG-UI support in their respective agent frameworks — Microsoft Agent Framework, Google ADK, and AWS Strands Agents. This endorsement is significant. When all three major cloud platforms' agent products support the protocol, it stops being a CopilotKit side project and starts becoming a de facto standard.

Community SDKs expanded to Kotlin, Go, Dart, Java, Rust, Ruby, and C++, covering all major non-TypeScript runtimes.

**Early 2026:** PydanticAI, Mastra, LlamaIndex, and AG2 added support, extending coverage into the Python ecosystem. An A2A middleware was added, allowing AG-UI to proxy A2A protocol — meaning AG-UI began penetrating agent-to-agent communication scenarios. Oracle Agent Spec support further expanded the enterprise market footprint.

**As of May 2026 (the time of this report):**
- GitHub stars: 13,400+
- Contributors: 103
- Releases: 8 official versions, latest April 21, 2026
- Open issues: 159
- Open PRs: 105
- Last commit: 3 hours ago

This is not a stale protocol.

### 2.5 Protocol vs. Framework: A Critical Distinction

Understanding where AG-UI sits in the stack is a prerequisite for evaluating its value to HelixOS.

AG-UI is a protocol, not a framework. It defines message formats and exchange rules — not "how you should write React components" or "which LLM to use." CopilotKit is AG-UI's first-party client implementation (a React SDK), but it's not the only option. You can build your own AG-UI client, or use the TypeScript SDK (`@ag-ui/core`) to wire up your own event handlers.

This matters because **adopting AG-UI does not mean adopting CopilotKit's full product stack**. HelixOS can adopt only the protocol specification and the low-level SDK, keeping its own UI components and Zustand state management completely intact.

---

## Horizontal Analysis: Competitive Landscape & Alternatives

When you want "better AI agent-to-frontend communication" in HelixOS, what are the options?

### 3.1 Framing

This space is evolving rapidly. There aren't strict direct competitors — different options operate at different abstraction levels. Four categories:

- **Class A — Protocol/standard layer:** AG-UI (subject of this report)
- **Class B — Framework layer (opinionated, with state management + UI):** CopilotKit, Assistant-UI, Vercel AI SDK
- **Class C — Custom-built:** Custom SSE/WebSocket
- **Class D — Different use case:** LiveKit Agents (voice-first)

### 3.2 Vercel AI SDK (`ai` package)

**Background:** Built by Vercel, deeply integrated with the Next.js ecosystem. Provides React hooks like `useChat`, `useCompletion`, `useObject`, and server-side functions like `streamText` and `generateObject`.

**Strengths:**
- Near-zero-config integration with Next.js API Routes
- `useChat` abstracts all streaming text details
- Unified interface across multiple LLM providers (OpenAI, Anthropic, Google, etc.)
- `experimental_streamData` for attaching tool call data to streams

**Limitations:**
- Fundamentally a high-level wrapper for "single-turn text streaming" — not an agent communication protocol
- No standardized state sync (no StateSnapshot/StateDelta mechanism)
- No standard events for tool call visualization (you stuff it into `streamData` yourself)
- No Interrupt/HITL mechanism
- Moderate LLM provider coupling
- Doesn't work cleanly with non-Vercel/non-Next.js backends

**Verdict for HelixOS:** Vercel AI SDK suits simple chat panels (e.g., InsightsAgentPanel if it only needs streaming text output). It cannot cover the core needs of Insight Center — agent step visibility, bidirectional shared state sync, HITL approval flows, real-time tool call visualization. Choosing it means choosing a better text-streaming library, not an agent communication solution.

### 3.3 CopilotKit

**Background:** The creators of AG-UI also maintain CopilotKit — the protocol's first-party React client implementation.

**Strengths:**
- Most complete AG-UI feature integration: `useCoAgent` for shared state bidirectional sync, `useCoAgentStateRender` to render agent state directly as UI components, `CopilotKit` provider handling all event wiring
- Deep built-in LangGraph and CrewAI integration, near-zero config
- `useCopilotAction` lets the UI layer define "frontend tools" that agents can call
- Generative UI: agents can dynamically render arbitrary React components

**Limitations:**
- More opinionated than AG-UI itself — stronger constraints on application structure
- Requires wrapping the entire app in a `<CopilotKit>` provider — higher invasiveness
- CopilotKit Cloud pricing becomes a cost concern at higher usage volumes
- Some advanced features (e.g., observability) are gated behind the SaaS

**Verdict for HelixOS:** CopilotKit is the fastest path if HelixOS decides to adopt AG-UI. However, HelixOS already has a mature Zustand architecture and component system. Using `@ag-ui/core` directly and mapping AG-UI events to existing Zustand stores maintains greater architectural control while avoiding the framework coupling CopilotKit introduces.

### 3.4 Assistant-UI

**Background:** A React component library focused on AI chat UI components (MessageList, Thread, UserMessage, AssistantMessage, etc.).

**Strengths:**
- High-quality UI components purpose-built for AI conversations
- Supports multiple runtimes (Vercel AI SDK, LangChain, custom)
- TypeScript-first with a clean component API
- Low barrier to entry — a polished chat interface in hours

**Limitations:**
- Pure UI component library, no protocol layer — it answers "how to display," not "how to communicate"
- Must be paired with another solution (Vercel AI SDK, AG-UI, custom SSE)
- For Insight Center, the domain-specific UI (signal cards, detail panel, evidence drawer) needs to be custom-built regardless

**Verdict for HelixOS:** Assistant-UI and AG-UI are complementary, not competing. AG-UI handles protocol and communication; assistant-ui (or HelixOS's own component system) handles rendering. Both can be adopted simultaneously.

### 3.5 Custom SSE/WebSocket

**Background:** Define your own event format, implement streaming with the `EventSource` API or `WebSocket`, no third-party protocol.

**Strengths:**
- Full control over protocol details
- No third-party dependencies, no upgrade risk
- Can be tailored precisely to HelixOS's domain-specific needs (e.g., "signal confidence changed" business events)

**Limitations:**
- Reinventing the wheel cost: state sync, error recovery, event ordering guarantees, HITL mechanism — every problem AG-UI already solved needs solving again
- No standard means every new agent framework integration (e.g., switching from LangGraph to PydanticAI) requires a bespoke adapter
- No ecosystem — no reusable SDKs, no reference implementations
- High long-term maintenance cost; as agent capabilities grow (multimodal, sub-agents, interrupts), a custom protocol becomes increasingly complex

**Verdict for HelixOS:** HelixOS is already effectively on this path — `use-signal-discovery.ts` polling, `insights-agent-panel.tsx` single-POST, JARVIS `setTimeout` mock. These aren't design failures; they were reasonable phased choices. But as HelixOS's AI capabilities deepen, the cost of maintaining a non-standard, custom communication layer will compound.

### 3.6 Comparison Matrix

| Dimension | AG-UI | Vercel AI SDK | CopilotKit | Custom |
|-----------|-------|---------------|------------|--------|
| **Streaming text output** | ✅ TextMessage events | ✅ useChat | ✅ | ✅ but self-built |
| **Tool call visualization** | ✅ ToolCall events | ⚠️ streamData | ✅ | ❌ self-built |
| **Bidirectional state sync** | ✅ Snapshot+Delta | ❌ | ✅ useCoAgent | ❌ self-built |
| **Human-in-the-loop** | ✅ Interrupt mechanism | ❌ | ✅ | ❌ self-built |
| **Agent reasoning visibility** | ✅ Reasoning events | ❌ | ✅ | ❌ self-built |
| **Framework agnostic** | ✅ Protocol layer | ⚠️ Vercel-leaning | ⚠️ | ✅ |
| **Transport agnostic** | ✅ SSE/WS/webhook | ❌ SSE only | ✅ | ✅ |
| **HelixOS invasiveness** | 🟡 Medium (SDK integration) | 🟢 Low | 🔴 High (provider wrap) | 🟢 Low but costly |
| **Ecosystem maturity** | 🟡 Rapidly growing | ✅ Mature | ✅ Mature | N/A |
| **Long-term maintenance cost** | 🟢 Low (stable protocol) | 🟡 Medium | 🟡 Medium | 🔴 High |

---

## HelixOS-Specific Feasibility Assessment

### 4.1 Diagnosis: HelixOS's Current AI Communication Patterns

Looking across the HelixOS codebase, the existing AI communication patterns follow one clear rule: **all AI functionality is synchronous request-response.**

- `insights-agent-panel.tsx`: `fetch` POST → `res.json()`, waits for full response
- `lib/hooks/use-signal-discovery.ts`: `setInterval` polling every 60 seconds
- `components/features/jarvis/jarvis-threads.tsx`: `setTimeout(1500ms)` with hardcoded mock response
- `lib/stores/slices/protocol-intelligence-slice.ts`: `orchestrateProtocol` is an `async/await` fetch call waiting for a complete JSON response

This means:
1. Users see loading → result, with no visibility into what the agent is doing in between
2. No step-level feedback (e.g., "Retrieving competitive intelligence...", "Calculating confidence...")
3. No ability to intervene mid-run (HITL)
4. Signal "real-time" is simulated polling, not event-driven

This is an honest description of technical debt, not a criticism. In the context of Insight Center specifically, these limitations are particularly pronounced — Insight Center's core value proposition is "turning AI reconnaissance into real-time decisions," but the communication layer is entirely synchronous.

### 4.2 Concrete AG-UI Value for HelixOS Insight Center

**Scenario 1: Real-time signal confidence stream**

Today: signals are static mock data.  
With AG-UI: an agent backend (e.g., a LangGraph graph connected to competitive intelligence sources, earnings transcript parsers, CRM data feeds) initializes the signal feed via `StateSnapshot`, then updates each signal's confidence score in real time via `StateDelta`. HelixOS's existing Zustand stores (`useEvidenceStore`, `useMemoStore`) can subscribe to these deltas directly — no UI logic rewrite required.

**Scenario 2: Agent step visibility (transparent AI)**

Today: user clicks "Run Analysis," sees a spinner, result appears.  
With AG-UI:
```
RunStarted → StepStarted("Retrieving field intelligence") 
→ StepFinished("Retrieving field intelligence")
→ StepStarted("Analyzing competitor positioning") 
→ ToolCallStart("search_earnings_transcript") → ToolCallEnd
→ TextMessageContent("Bristol's Q1 call revealed...")
→ StateSnapshot({ confidence: 0.92, urgency: "critical" })
→ RunFinished
```
Every step can be rendered in the UI — progress bars in signal cards, live tool call records, dynamic confidence updates.

**Scenario 3: Human-in-the-Loop approval**

Insight Center's core workflow is "agent proposes, human decides." AG-UI's Interrupt mechanism is a natural fit:
- Agent reaches a decision point and emits `RunFinished { outcome: { type: "interrupt", interrupts: [{ actionId: "approve_signal", prompt: "Accept this signal and push to commercial team?" }] } }`
- Frontend pauses and renders the approval UI (the existing ActionRail component)
- After the user approves, the frontend sends a new `RunAgentInput` with `resume: [{ actionId: "approve_signal", result: "approved" }]`
- Agent continues execution

This is significantly cleaner than the current pattern of "frontend sends a POST, backend reruns everything."

**Scenario 4: Clinical and Business workspace shared state**

The existing `InsightCenterViewState` manages `selectedSignalIds`, `evidenceDrawerOpen`, `memoDrawerOpen`, etc. Under an AG-UI architecture, these become part of the agent's shared state — the agent not only knows which signal the user has selected, it can proactively update UI state ("I found a new key piece of evidence — auto-opening the evidence drawer").

### 4.3 Technical Feasibility Assessment

**Feasibility: High.** There are no technical blockers.

1. **HelixOS's Next.js + TypeScript is fully compatible with AG-UI.** The TypeScript SDK installs directly: `npm install @ag-ui/core`

2. **Zustand and AG-UI's state model are a natural fit.** AG-UI's `StateDelta` is RFC 6902 JSON Patch. Zustand's `set` accepts functional updates. The adapter between them is thin:
   ```typescript
   agentStream.subscribe(event => {
     if (event.type === EventType.STATE_DELTA) {
       useInsightCenterStore.setState(state =>
         applyPatch(state, event.delta).newDocument
       )
     }
   })
   ```

3. **Incremental adoption is supported.** AG-UI doesn't require a full rewrite. Start with one sub-feature (e.g., real-time updates for Business Signal Feed), validate the architecture, then expand.

4. **Low backend compatibility cost.** If HelixOS's agent backend is LangGraph (Python) or any Python framework, AG-UI has corresponding Python SDKs and integrations. If the backend is a custom Node.js service, wrap existing logic with `@ag-ui/core`'s `AbstractAgent` class.

**Key risks and mitigations:**

| Risk | Severity | Mitigation |
|------|----------|------------|
| Protocol still pre-v1.0, actively evolving | 🟡 Medium | Core API is stable; event types won't change significantly. The only known breaking change is `THINKING_` → `REASONING_` event prefix migration |
| Team familiarity with event-driven / Observable patterns | 🟡 Medium | Observable/RxJS has a learning curve, but AG-UI provides a high-level `runAgent` abstraction that shields most complexity |
| Coexistence with existing mock data | 🟢 Low | AG-UI runs perfectly on mock agents (`AbstractAgent` is trivial to implement) — no real backend needed to start |
| CopilotKit commercial lock-in | 🟢 Low | Use `@ag-ui/core` directly to avoid lock-in; HelixOS retains architectural neutrality |

### 4.4 Three Future Scenarios

**Scenario A (Most Likely): Incremental adoption, Insight Center becomes the internal template**

HelixOS starts with the Insight Center's `BusinessSignalFeed`, replacing `use-signal-discovery.ts` polling with an `@ag-ui/core` HttpAgent stream. After validating the pattern, it expands to JARVIS chat (replacing the `setTimeout` mock) and Protocol Engine (replacing the synchronous `orchestrateProtocol` fetch). The end state is a HelixOS-native AG-UI communication layer. Timeline: 6–12 months with independent value delivered at each phase.

**Scenario B (Most Ambitious): AG-UI becomes the agentic OS foundation**

As HelixOS's AI capabilities deepen, AG-UI becomes not just the Insight Center's communication layer but the platform-wide agent protocol. Ralph's execution state, JARVIS's multi-agent swarm state, Protocol Engine's AI orchestration — all surface as transparent AG-UI event streams. HelixOS becomes a genuine agentic operating system rather than a SaaS product with AI features.

**Scenario C (Most Dangerous): Half-adoption, worse than the status quo**

AG-UI is partially adopted — the frontend has event handlers, but the backend agents still respond with synchronous REST. Or CopilotKit's provider architecture conflicts with HelixOS's auth system (PersonaGuard, useAuth), generating workarounds. This state is worse than doing nothing: increased technical debt, no meaningful UX improvement.

**Mitigation:** Explicitly adopt only the `@ag-ui/core` protocol layer (not CopilotKit's full framework), start with one isolated module, maintain a clear rollback path.

---

## Implementation Roadmap: Starting from Insight Center

### Phase IC-05 (Recommended Starting Point): Real-Time Signal Feed

**Goal:** Replace `use-signal-discovery.ts` polling with an AG-UI `HttpAgent` stream.

**Steps:**

1. **Install the SDK:**
   ```bash
   npm install @ag-ui/core fast-json-patch
   ```

2. **Create a Signal Feed Agent adapter** (`lib/agents/signal-feed-agent.ts`):
   ```typescript
   import { HttpAgent } from '@ag-ui/core'

   export const signalFeedAgent = new HttpAgent({
     url: process.env.NEXT_PUBLIC_AGENT_ENDPOINT + '/signal-feed',
     agentId: 'helix-signal-feed',
   })
   ```

3. **Update `use-signal-discovery.ts`** — replace `setInterval` polling with `signalFeedAgent.runAgent().subscribe()`, mapping `StateSnapshot` events into the Zustand store.

4. **Update `insight-center-route-shell.tsx`** to source signals from the event stream rather than static mock data.

**Backend requirement:** The `/signal-feed` endpoint needs to accept a `RunAgentInput` POST and return an AG-UI-compatible SSE event stream. Start with a simple mock agent (emit a `StateDelta` every few seconds) to validate the frontend integration before wiring to a real LangGraph agent.

### Phase IC-06 (Second Step): Event-Driven JARVIS Chat

**Goal:** Replace `jarvis-threads.tsx`'s `setTimeout` mock with AG-UI `TextMessage` and `ToolCall` events — real streaming agent conversation.

**Key changes:** Rewrite `handleSubmit` to call AG-UI `runAgent`. Subscribe to `TextMessageContent` events to stream message content. Subscribe to `StepStarted/StepFinished` to render agent reasoning steps. Subscribe to `ToolCallStart/End/Result` to visualize tool calls inline.

### Phase IC-07 (Third Step): HITL Approval Flow

**Goal:** Wire Insight Center's signal approval workflow to AG-UI's Interrupt mechanism.

**Trigger scenario:** When an agent detects a critical-urgency signal, instead of pushing it directly to the feed, it emits a `RunFinished` interrupt requesting confirmation from the Commercial Strategy team.

**UI layer:** The existing `ActionRail` component can be extended as the interrupt approval surface. UI component continuity is preserved; all that changes is connecting to AG-UI's interrupt resume API.

### What Not to Do Yet

- **Don't** introduce the full CopilotKit React provider — too invasive, high collision risk with PersonaGuard and the existing auth system
- **Don't** migrate everything without a real agent backend — mock agents are a valid transitional state, but with a defined timeline
- **Don't** onboard the full JARVIS canvas page (`app/jarvis/canvas/page.tsx`) in one go — too architecturally complex; validate the pattern in the more structured Insight Center context first

---

## Sources

| Source | Type | Accessed |
|--------|------|----------|
| [AG-UI GitHub Repository](https://github.com/ag-ui-protocol/ag-ui) | Primary: official repository | 2026-05-08 |
| [AG-UI Official Docs — Introduction](https://docs.ag-ui.com/introduction) | Primary: official documentation | 2026-05-08 |
| [AG-UI Events Reference](https://docs.ag-ui.com/concepts/events) | Primary: official documentation | 2026-05-08 |
| [AG-UI State Management](https://docs.ag-ui.com/concepts/state) | Primary: official documentation | 2026-05-08 |
| [AG-UI Core Architecture](https://docs.ag-ui.com/concepts/architecture) | Primary: official documentation | 2026-05-08 |
| [AG-UI vs MCP vs A2A](https://docs.ag-ui.com/agentic-protocols) | Primary: official documentation | 2026-05-08 |
| HelixOS source: `components/features/insights/insights-agent-panel.tsx` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `lib/hooks/use-signal-discovery.ts` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `components/features/jarvis/jarvis-threads.tsx` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `lib/stores/slices/protocol-intelligence-slice.ts` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `components/features/insight-center/` | Primary: internal codebase | 2026-05-08 |
