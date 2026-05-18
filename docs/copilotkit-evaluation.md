# CopilotKit SDK: Evaluation for HelixOS Agent-Native Application

> **Date:** May 8, 2026 | **Subject:** CopilotKit SDK ([github.com/copilotkit/copilotkit](https://github.com/CopilotKit/CopilotKit)) | **Companion to:** [ag-ui-evaluation.md](./ag-ui-evaluation.md)

---

## Table of Contents

1. [What CopilotKit Actually Is (2026 Edition)](#what-copilotkit-actually-is-2026-edition)
2. [The SDK Surface: What You Get](#the-sdk-surface-what-you-get)
3. [Architecture: How It Fits Together](#architecture-how-it-fits-together)
4. [HelixOS Current State vs CopilotKit Primitives](#helixos-current-state-vs-copilotkit-primitives)
5. [Feature-by-Feature Assessment for HelixOS](#feature-by-feature-assessment-for-helixos)
6. [Integration Patterns & Code Examples](#integration-patterns--code-examples)
7. [Risk Assessment](#risk-assessment)
8. [Recommendation: A Three-Layer Adoption Model](#recommendation-a-three-layer-adoption-model)
9. [Sources](#sources)

---

## What CopilotKit Actually Is (2026 Edition)

CopilotKit started in 2023 as a React component library for adding a chat copilot panel to web apps. By May 2026, it has grown into something substantially more ambitious: **the full frontend stack for agent-native applications**.

Key facts at the time of this evaluation:
- **GitHub stars:** 31,100+
- **Forks:** 4,000+
- **Contributors:** 173
- **Releases:** 1,360 (highly active release cadence)
- **License:** MIT
- **Latest version:** 1.57.1 (released ~18 hours before this evaluation)
- **Language composition:** 76.6% TypeScript, 10.8% MDX (docs), 7.9% Python

CopilotKit is also the creator and primary steward of the AG-UI protocol (covered in [ag-ui-evaluation.md](./ag-ui-evaluation.md)). Understanding this relationship is essential: **CopilotKit is the opinionated, full-stack implementation layer built on top of the open AG-UI protocol**. You can use AG-UI without CopilotKit; you cannot use CopilotKit without AG-UI underneath.

The positioning: AG-UI = the protocol (like HTTP). CopilotKit = the framework (like Express/Next.js on top of HTTP).

---

## The SDK Surface: What You Get

### Packages

CopilotKit ships as a set of focused npm packages:

| Package | Purpose |
|---------|---------|
| `@copilotkit/react-core` | Core provider, hooks (`useAgent`, `useFrontendTool`, `useCoAgent`, `useCopilotKit`) |
| `@copilotkit/react-ui` | Prebuilt chat UI components (`CopilotSidebar`, `CopilotPopup`, `CopilotChat`) |
| `@copilotkit/runtime` | Server-side runtime (`CopilotRuntime`, `copilotRuntimeNextJSAppRouterEndpoint`) |
| `@copilotkit/sdk-python` | Python SDK for agent backends (LangGraph, PydanticAI, etc.) |
| `@copilotkit/react-native` | React Native support (new, added to release system May 2026) |

### Core Hooks (the `@copilotkit/react-core/v2` API)

**`useAgent({ agentId })`** — The flagship hook. A proper superset of the older `useCoAgent`. Gives you:
- `agent.state` — the agent's current shared state (bidirectional)
- `agent.setState(patch)` — push a state update from the frontend to the agent
- `agent.isRunning` — boolean indicating if the agent is currently executing
- `agent.run(message)` — programmatically trigger an agent run

**`useFrontendTool({ name, description, parameters, handler })`** — Register a client-side tool that agents can invoke. The agent backend calls this tool and gets a response, letting agents directly manipulate the frontend (update state, trigger navigation, show modals, etc.).

**`useCopilotKit()`** — Access the CopilotKit context. Exposes `copilotkit.runAgent(message)` and `copilotkit.runTool({ name })` for programmatic triggering without a chat UI.

**`useCoAgentStateRender({ agentId, render })`** — Subscribe to an agent's state and render a React component when it changes. Useful for building "live" views that reflect agent progress without a chat panel.

### Generative UI System

CopilotKit has the most complete Generative UI system of any agentic frontend framework. Three patterns:

**1. Tool Rendering (controlled):** Register a React component to render when a specific tool is called. The component receives the tool arguments (pre-execution) and the result (post-execution) as props. Lets you show custom progress UIs, confirm dialogs, or rich result cards instead of raw text.

```typescript
// Agent calls "search_competitor_data" → this component renders inline
useCopilotAction({
  name: "search_competitor_data",
  description: "Search for competitive intelligence",
  parameters: [{ name: "company", type: "string" }],
  render: ({ status, args, result }) => (
    <CompetitorDataCard 
      company={args.company} 
      isLoading={status === "inProgress"}
      data={result}
    />
  ),
})
```

**2. State Rendering (declarative):** Bind a React component to a slice of agent state, re-rendering whenever that state updates via StateDelta. The component becomes a live "projection" of the agent's mind.

**3. A2UI (declarative Gen-UI):** Agents emit a structured JSON schema; the CopilotKit A2UI middleware automatically renders pre-registered components matching the schema. The agent doesn't need to know what the components look like — it just declares intent.

**4. MCP Apps:** CopilotKit can act as a host for MCP servers, letting agents bring interactive micro-apps into the UI.

### Prebuilt UI Components

- `CopilotSidebar` — full-width collapsible sidebar with chat + tool rendering, supports `position` prop (left/right, added 12 hours ago)
- `CopilotPopup` — floating chat bubble
- `CopilotChat` — embeddable chat panel for inline placement
- All support slots system for partial customization without going fully headless

### Headless Mode

Every prebuilt component has a headless equivalent. `useCopilotChat()` gives you the raw message list, `sendMessage` handler, and loading state without any rendered HTML. Full design control with zero UI opinions.

### The Copilot Runtime (Server-Side)

The runtime is a Node.js middleware that sits between the frontend and agent backends:

```typescript
// app/api/copilotkit/route.ts
import { CopilotRuntime, copilotRuntimeNextJSAppRouterEndpoint } from "@copilotkit/runtime"
import { HttpAgent } from "@ag-ui/client"

const runtime = new CopilotRuntime({
  agents: {
    "signal-feed": new HttpAgent({ url: process.env.SIGNAL_FEED_AGENT_URL }),
    "jarvis": new HttpAgent({ url: process.env.JARVIS_AGENT_URL }),
    "protocol-engine": new HttpAgent({ url: process.env.PROTOCOL_ENGINE_URL }),
  },
  a2ui: {}, // enables declarative Gen-UI for all agents
})

export const POST = async (req) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: new ExperimentalEmptyAdapter(),
    endpoint: "/api/copilotkit",
  })
  return handleRequest(req)
}
```

What the runtime provides over a direct AG-UI connection:
- **Authentication:** Safe defaults; agent endpoints are not exposed to unauthenticated clients
- **AG-UI middleware:** Server-side middleware chain (logging, guardrails, request transformation) that can't be tampered with by the client
- **Agent routing:** Automatic discovery and dispatch when multiple agents are registered
- **Premium features:** Threads (conversation persistence), observability dashboard, inspector UI

### Threads (Conversation Persistence)

Threads is a first-class feature: persistent conversation history across sessions, including agent state and message history. Available on the free Developer tier of Copilot Cloud, or self-hostable via the Intelligence Platform. Relevant for HelixOS's JARVIS feature and any long-running agent workflows (e.g., ongoing clinical protocol reviews).

### Observability & Inspector

- **AG-UI Event Inspector:** Real-time visualization of AG-UI event streams — shows every `StateSnapshot`, `StateDelta`, `ToolCallStart`, etc. as they arrive. Indispensable for debugging agent behavior.
- **Hook Explorer:** Live view of all registered hooks and their current state
- **Observability Dashboard:** (Premium) Full trace viewer for agent runs, latency breakdown, error rates

---

## Architecture: How It Fits Together

```
┌─────────────────────────────────────────────────────┐
│                  HelixOS Frontend                    │
│                                                      │
│  <CopilotKit runtimeUrl="/api/copilotkit">           │
│    ├── useAgent("signal-feed")      → Insight Center │
│    ├── useAgent("jarvis")           → JARVIS Canvas  │
│    ├── useAgent("protocol-engine")  → Protocol App   │
│    ├── useFrontendTool(...)         → UI mutations    │
│    └── CopilotSidebar (headless)    → JARVIS chat    │
│  </CopilotKit>                                       │
└─────────────────────────────┬───────────────────────┘
                              │ SSE / WebSocket
                              ▼
┌─────────────────────────────────────────────────────┐
│             Copilot Runtime (Next.js API)            │
│             POST /api/copilotkit                     │
│                                                      │
│  Auth check → AG-UI middleware → Agent routing       │
│                                                      │
│  Agents registered:                                  │
│    "signal-feed"     → HttpAgent → signal-feed svc   │
│    "jarvis"          → HttpAgent → jarvis agent svc  │
│    "protocol-engine" → HttpAgent → protocol agent    │
└─────────────────────────────┬───────────────────────┘
                              │ AG-UI event stream
                              ▼
┌─────────────────────────────────────────────────────┐
│              Agent Backends                          │
│  (LangGraph Python / Node.js / any AG-UI-compatible) │
│                                                      │
│  Emit: RunStarted, StepStarted, ToolCall*, State*,   │
│         TextMessage*, ReasoningContent, RunFinished  │
└─────────────────────────────────────────────────────┘
```

The single `<CopilotKit runtimeUrl="/api/copilotkit">` provider is the key integration point. It wraps the application once and makes all hooks available everywhere in the React tree.

---

## HelixOS Current State vs CopilotKit Primitives

### Current Dependencies (relevant to AI)

From `package.json`:
```json
"@ai-sdk/google": "^3.0.22",
"@ai-sdk/openai": "^3.0.26",
"@langchain/core": "^1.1.41",
"@langchain/langgraph": "^1.2.9",
"@langchain/openai": "^1.3.0",
"@microsoft/agent-framework": "^0.0.1-beta",
"@voltagent/core": "^2.3.5",
"ai": "^6.0.79",
"zustand": "^5.0.12"
```

Key observation: **No `@copilotkit/*` packages exist today.** HelixOS has LangGraph (the agent framework that CopilotKit integrates with most deeply), Vercel AI SDK, VoltAgent, and Microsoft Agent Framework. This is a rich agent backend story — CopilotKit would be the missing frontend communication layer.

### Mapping HelixOS Features to CopilotKit Primitives

| HelixOS Feature | Current Implementation | CopilotKit Primitive | Gap Closed |
|-----------------|----------------------|---------------------|------------|
| JARVIS chat (`jarvis-threads.tsx`) | `setTimeout(1500)` mock | `useAgent` + `CopilotSidebar` headless | Streaming, real execution |
| Agentic Trace (JARVIS "reasoning" display) | Hardcoded static `MOCK_JARVIS_RESPONSE.reasoning` | `useCoAgentStateRender` | Live agent step visibility |
| Signal feed (`use-signal-discovery.ts`) | `setInterval` 60s polling | `useAgent` + shared state via `StateSnapshot/Delta` | Event-driven real-time |
| Insights Concierge (`insights-agent-panel.tsx`) | `fetch POST` → `res.json()` | `useCopilotChat` headless or `CopilotSidebar` | Streaming, tool call visibility |
| Protocol Engine orchestration | `orchestrateProtocol` async fetch | `useAgent("protocol-engine")` + tool rendering | Step visibility, HITL |
| Signal approval flow | Manual UI button → POST | `useFrontendTool` or AG-UI Interrupt | Structured HITL |
| JARVIS daily briefing (GET) | `fetch GET /api/agents/jarvis` | `copilotkit.runAgent()` programmatic | No chat needed |
| VoltAgent task queue | Custom hooks in `voltagent-client.ts` | `useAgent` state sync | Unified agent protocol |

### The `packages/core/agents/src/voltagent-client.ts` Pattern

HelixOS has already invented its own `useAgentChat`, `useAgentDetail`, `useAgentList`, and `useAgentTrigger` hooks in `voltagent-client.ts`. This is a home-grown implementation of almost exactly what CopilotKit's `useAgent` provides — but synchronous (no streaming, no state delta). CopilotKit would replace this entire module with battle-tested, streaming-capable equivalents.

---

## Feature-by-Feature Assessment for HelixOS

### 1. Streaming Chat (JARVIS + Insights Concierge)

**Current gap:** Both JARVIS (`setTimeout` mock) and Insights Concierge (single POST + `res.json()`) are completely synchronous.

**CopilotKit solution:** `useCopilotChat()` (headless) or `CopilotSidebar` (prebuilt).

```typescript
// Replace jarvis-threads.tsx's handleSubmit with:
const { visibleMessages, appendMessage, isLoading } = useCopilotChat({ agentId: "jarvis" })

// appendMessage sends to the agent; visibleMessages streams back in real-time
// Agent's TextMessage events flow directly into visibleMessages
```

The existing JARVIS UI (dark theme, reasoning trace display, agent avatar cards) can remain unchanged — CopilotKit headless mode provides only the data, not the rendering.

**Fit: Excellent.** The JARVIS UI is already a custom design; headless mode maps perfectly.

### 2. Agent Step Visibility (Agentic Trace)

JARVIS already has a beautiful "Agentic Trace" UI that displays which sub-agents ran and what they did (`Context Curator`, `Notebook Accelerator`, `DataOps Sentinel`). Currently hardcoded to `MOCK_JARVIS_RESPONSE.reasoning`.

**CopilotKit solution:** `useCoAgentStateRender` subscribing to the `steps` slice of agent state.

```typescript
useCoAgentStateRender({
  agentId: "jarvis",
  render: ({ state }) => (
    <AgenticTracePanel steps={state.reasoning ?? []} />
  ),
})
```

The LangGraph backend can populate `state.reasoning` with real `StepStarted`/`StepFinished` events, and the existing trace card UI receives live data with no layout changes.

**Fit: Excellent.** The UI scaffolding is already done; it just needs real data.

### 3. Tool Call Visualization (Insight Center + Protocol Engine)

When a JARVIS agent calls a tool (e.g., `search_earnings_transcript`, `query_clinical_db`), CopilotKit can render a custom React component in the chat — showing the tool name, arguments, progress, and result.

```typescript
useCopilotAction({
  name: "query_signal_confidence",
  description: "Query signal confidence from evidence base",
  parameters: [{ name: "signalId", type: "string" }],
  render: ({ status, args, result }) => (
    <SignalConfidenceCard 
      signalId={args.signalId} 
      loading={status === "inProgress"}
      confidence={result?.confidence}
    />
  ),
})
```

For Protocol Engine's AI orchestration, this makes the "black box" of AI decision-making transparent — every tool call surfaces as a visible, interactive card.

**Fit: Very good.** Requires implementing `useCopilotAction` wrappers for the tool calls HelixOS's agents already make.

### 4. Shared State (Insight Center Signal Feed)

The most powerful CopilotKit feature for Insight Center. `useAgent` gives bidirectional shared state:

```typescript
// In BusinessSignalFeed or InsightCenterRouteShell:
const { agent } = useAgent({ agentId: "signal-feed" })

// agent.state is the live agent state, updated via StateDelta
const signals = agent.state.signals ?? []

// User selects a signal → push state back to agent
const handleSignalSelect = (id: string) => {
  agent.setState({ selectedSignalId: id })
  // Agent backend receives this update and can respond (e.g., fetch evidence)
}
```

This replaces `use-signal-discovery.ts`'s polling and makes the signal feed genuinely agent-driven. The agent backend pushes `StateDelta` events when new signals arrive, confidence scores change, or evidence is added.

**Fit: Excellent.** This is exactly the use case shared state was built for.

### 5. Frontend Tools (Agent-Driven UI Mutations)

CopilotKit's `useFrontendTool` lets agents call into the frontend — navigating to a page, opening a drawer, filtering a list, highlighting a risk.

```typescript
// Register tools that agents can call
useFrontendTool({
  name: "openEvidenceDrawer",
  description: "Open the evidence drawer for a signal",
  parameters: z.object({ signalId: z.string() }),
  handler: async ({ signalId }) => {
    useInsightCenterStore.getState().openEvidenceDrawer(signalId)
    return `Evidence drawer opened for signal ${signalId}`
  },
})

useFrontendTool({
  name: "navigateToClinicalWorkspace",
  description: "Switch to the clinical workspace zone",
  handler: async () => {
    router.push("/insights?zone=clinical")
    return "Navigated to clinical workspace"
  },
})
```

This enables a genuinely agentic OS behavior where JARVIS or the Insight agent can proactively update the UI based on what it finds — not just respond to queries.

**Fit: Very good.** The existing Zustand stores (`useInsightCenterStore`, `useEvidenceStore`, etc.) become tool-callable surfaces.

### 6. Human-in-the-Loop (Signal Approval, Protocol Review)

CopilotKit handles interrupts via the AG-UI protocol's interrupt mechanism, surfaced through the `useCopilotAction` confirmation pattern:

```typescript
useCopilotAction({
  name: "approveSignalForCommercialTeam",
  description: "Push a high-confidence signal to the commercial team",
  parameters: [
    { name: "signalId", type: "string" },
    { name: "rationale", type: "string" },
  ],
  renderAndWaitForResponse: ({ args, respond, status }) => (
    <SignalApprovalCard
      signal={signals.find(s => s.id === args.signalId)}
      rationale={args.rationale}
      onApprove={() => respond({ approved: true })}
      onReject={() => respond({ approved: false })}
    />
  ),
})
```

The agent halts until `respond()` is called. The existing ActionRail component can be the approval UI surface. Protocol Engine's AI-drafted amendment reviews could use the same pattern.

**Fit: Excellent.** This directly maps to Insight Center's "human must confirm before signal is acted on" requirement.

### 7. Programmatic Control (No Chat Window Needed)

Insight Center is not a chat application — it's a structured workspace where agents run in the background and surface results into purpose-built UI panels. CopilotKit's Programmatic Control mode handles exactly this:

```typescript
const { copilotkit } = useCopilotKit()
const { agent } = useAgent({ agentId: "signal-feed" })

// Trigger analysis from a button, not a chat prompt
const handleRunAnalysis = async () => {
  await copilotkit.runAgent("Refresh competitive signals for current portfolio")
}

// Or trigger a specific tool directly
const handleRefreshConfidence = async () => {
  await copilotkit.runTool({ 
    name: "recalculate_signal_confidence",
    parameters: { portfolioId: currentPortfolio }
  })
}
```

This means HelixOS can get all the benefits of AG-UI streaming, state sync, and tool call visibility without adding a chat panel to every page.

**Fit: Excellent.** This is the pattern Insight Center, Protocol Engine, and Evidence Center all need.

---

## Integration Patterns & Code Examples

### Setup (Next.js App Router)

**Step 1: Install packages**
```bash
npm install @copilotkit/react-core @copilotkit/react-ui @copilotkit/runtime
```

**Step 2: Create the runtime endpoint**

```typescript
// app/api/copilotkit/route.ts
import { 
  CopilotRuntime, 
  ExperimentalEmptyAdapter,
  copilotRuntimeNextJSAppRouterEndpoint 
} from "@copilotkit/runtime"
import { HttpAgent } from "@ag-ui/client"
import { NextRequest } from "next/server"
import { requireAuthenticated } from "@/lib/api/route-security"

const runtime = new CopilotRuntime({
  agents: {
    "signal-feed": new HttpAgent({ url: process.env.SIGNAL_FEED_AGENT_URL! }),
    "jarvis": new HttpAgent({ url: process.env.JARVIS_AGENT_URL! }),
    "protocol-engine": new HttpAgent({ url: process.env.PROTOCOL_ENGINE_URL! }),
  },
})

export async function POST(req: NextRequest) {
  // HelixOS auth check before forwarding to agents
  const authResult = await requireAuthenticated(req)
  if ("response" in authResult) return authResult.response

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: new ExperimentalEmptyAdapter(),
    endpoint: "/api/copilotkit",
  })
  return handleRequest(req)
}
```

**Step 3: Add the provider to the app layout**

```typescript
// app/layout.tsx (add to existing layout)
import { CopilotKit } from "@copilotkit/react-core"

// Wrap the existing auth/theme providers:
<PersonaGuard>
  <CopilotKit runtimeUrl="/api/copilotkit">
    {children}
  </CopilotKit>
</PersonaGuard>
```

The `<CopilotKit>` provider is lightweight — it adds a React context and opens an SSE connection to the runtime when an agent is first used. It does not add any visible UI or change existing layouts.

### Pattern: Replace JARVIS Mock with Real Streaming

```typescript
// components/features/jarvis/jarvis-threads.tsx (new version)
import { useCopilotChat } from "@copilotkit/react-core/v2"
import { useCoAgentStateRender } from "@copilotkit/react-core/v2"

export function JarvisThreads() {
  const { visibleMessages, appendMessage, isLoading } = useCopilotChat({
    agentId: "jarvis",
  })

  // Subscribe to reasoning state from agent
  useCoAgentStateRender({
    agentId: "jarvis",
    render: ({ state }) => state.reasoning ? (
      <AgenticTracePanel steps={state.reasoning} />
    ) : null,
  })

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!input.trim() || isLoading) return
    await appendMessage({ role: "user", content: input })
    setInput("")
  }

  // Rest of the existing JSX unchanged — visibleMessages replaces messages state
}
```

### Pattern: Insight Center Live Signal Feed

```typescript
// lib/hooks/use-signal-discovery.ts (new version)
import { useAgent } from "@copilotkit/react-core/v2"

export function useSignalDiscovery() {
  const { agent } = useAgent({ agentId: "signal-feed" })
  
  return {
    signals: agent.state.signals ?? [],
    isLoading: agent.isRunning,
    refresh: () => agent.run("Refresh signals for current portfolio"),
    selectSignal: (id: string) => agent.setState({ selectedSignalId: id }),
  }
}
```

---

## Risk Assessment

### Risk 1: Provider Invasiveness
**Description:** `<CopilotKit>` must wrap the app at a high enough level to be available everywhere. In HelixOS this is `app/layout.tsx`, which is already wrapping `PersonaGuard`, `ThemeProvider`, etc.

**Severity:** 🟡 Medium  
**Reality check:** The provider is ~50 lines of React context code. It doesn't change routing, auth, or existing component behavior. Auth is still enforced at the `/api/copilotkit` endpoint level. The risk is manageable.

### Risk 2: Auth Integration
**Description:** HelixOS uses `better-auth` with a `requireAuthenticated` middleware. CopilotKit routes to agents through `/api/copilotkit`. The auth check must be added to this endpoint (not automated by CopilotKit itself).

**Severity:** 🟢 Low  
**Mitigation:** `requireAuthenticated(req)` is already used in all agent routes. Adding it to the new `/api/copilotkit` route is one line. The Copilot Runtime handles it cleanly (shown in the code example above).

### Risk 3: VoltAgent Conflict
**Description:** HelixOS already has `@voltagent/core` installed and custom hooks in `voltagent-client.ts`. CopilotKit and VoltAgent partially overlap (both provide agent communication primitives).

**Severity:** 🟡 Medium  
**Mitigation:** They don't technically conflict — you can run both. The migration path is to replace `voltagent-client.ts`'s custom hooks with CopilotKit's hooks over time. Do not rip out VoltAgent before validating the CopilotKit replacement. The `useAgentChat`, `useAgentDetail`, etc. hooks in `voltagent-client.ts` can be deprecated incrementally.

### Risk 4: Framework Coupling
**Description:** CopilotKit is more opinionated than using `@ag-ui/core` directly. The `<CopilotKit>` provider, the `useCopilotAction`/`useFrontendTool` APIs, and the Runtime create coupling to the CopilotKit ecosystem.

**Severity:** 🟡 Medium  
**Reality check:** CopilotKit is built on AG-UI (an open protocol). The migration off CopilotKit is always possible by replacing the provider with `@ag-ui/core` HttpAgent calls. The exit path exists. Given HelixOS's complexity, the productivity benefit of CopilotKit's complete ecosystem (inspector, observability, threads, generative UI) likely outweighs the coupling risk.

### Risk 5: Copilot Cloud / SaaS Lock-In
**Description:** Threads, observability, and the Intelligence Platform are hosted features (CopilotKit Cloud). Premium features require a paid account.

**Severity:** 🟢 Low  
**Reality check:** All premium features are self-hostable via the [Self-Hosting Intelligence](https://docs.copilotkit.ai/premium/self-hosting) option. The core SDK (runtime, hooks, components) is fully MIT and works without any cloud dependency. HelixOS's `CLINIVISA` infrastructure can host everything.

### Risk 6: React 19 Compatibility
**Description:** HelixOS uses React 19.2.3. CopilotKit targets React and must be compatible.

**Severity:** 🟢 Low  
**Status:** CopilotKit's active release cadence (1,360+ releases) and the React 19 ecosystem being the current standard make compatibility a non-issue. The `@copilotkit/react-core/v2` import path is the current API surface.

---

## Recommendation: A Three-Layer Adoption Model

Given HelixOS's existing architecture (Zustand, multiple agent frameworks, custom auth, rich UI component library), the recommendation is a **three-layer adoption**:

### Layer 1: Protocol + Runtime (Adopt Immediately)
Install `@copilotkit/runtime` and create the `/api/copilotkit` endpoint. Register JARVIS, Signal Feed, and Protocol Engine as HttpAgents. This layer has zero frontend impact and adds the secure, routed AG-UI communication foundation. The existing `/api/agents/jarvis` endpoint continues to work in parallel.

**Packages:** `@copilotkit/runtime`, `@ag-ui/client`  
**Files changed:** 1 new file (`app/api/copilotkit/route.ts`)  
**Risk:** Minimal

### Layer 2: Shared State + Programmatic Control (Phase IC-05)
Add `@copilotkit/react-core` to the app layout. Replace `use-signal-discovery.ts` polling with `useAgent("signal-feed")`. Replace `insights-agent-panel.tsx`'s single-POST with `useCopilotChat` headless. This delivers the immediate user-visible value: real-time signals, streaming responses, agent step visibility.

**Packages:** `@copilotkit/react-core`  
**Files changed:** `app/layout.tsx` (provider wrap), `lib/hooks/use-signal-discovery.ts` (rewrite), `components/features/insights/insights-agent-panel.tsx` (hook swap)  
**Risk:** Low-medium (validate auth integration first)

### Layer 3: Generative UI + HITL (Phase IC-06/IC-07)
Once Layer 2 is stable, add `useCopilotAction` for tool rendering in JARVIS and signal approval HITL. Register `useFrontendTool` handlers on the Insight Center's Zustand stores. Replace JARVIS's `setTimeout` mock with real LangGraph backend streaming.

**Packages:** No new packages (uses `@copilotkit/react-core` already installed)  
**Files changed:** `jarvis-threads.tsx`, `business-workspace.tsx`, `clinical-workspace.tsx`, `insight-center-route-shell.tsx`  
**Risk:** Low (incremental, each feature isolated)

### What to Skip (For Now)

- **`@copilotkit/react-ui` prebuilt components** — JARVIS and Insight Center have custom-designed UIs; prebuilt chat panels would conflict. Use headless mode exclusively.
- **Copilot Cloud threads** — evaluate after Layer 2 is working. Self-host if needed.
- **A2UI / MCP Apps** — advanced patterns; not needed for the core agent communication story.

### Migration Priority vs. Business Value Matrix

| Migration | Effort | User Value | Recommended Phase |
|-----------|--------|------------|-------------------|
| `/api/copilotkit` runtime endpoint | 1 day | None (infrastructure) | Now |
| `use-signal-discovery.ts` → `useAgent` | 2 days | Real-time signals | IC-05 |
| `insights-agent-panel.tsx` → `useCopilotChat` | 1 day | Streaming chat | IC-05 |
| JARVIS `setTimeout` → real agent | 3 days | Live reasoning trace | IC-06 |
| Signal approval HITL | 2 days | Structured approvals | IC-07 |
| Protocol Engine tool rendering | 3 days | AI transparency | IC-08 |
| VoltAgent hooks → `useAgent` | 2 days | Codebase simplification | IC-09 |

---

## Sources

| Source | Type | Accessed |
|--------|------|----------|
| [CopilotKit GitHub Repository](https://github.com/CopilotKit/CopilotKit) | Primary: official repository | 2026-05-08 |
| [CopilotKit Docs — Overview](https://docs.copilotkit.ai/) | Primary: official documentation | 2026-05-08 |
| [CopilotKit Docs — Copilot Runtime](https://docs.copilotkit.ai/backend/copilot-runtime) | Primary: official documentation | 2026-05-08 |
| [CopilotKit Docs — Shared State](https://docs.copilotkit.ai/shared-state) | Primary: official documentation | 2026-05-08 |
| [CopilotKit Docs — Frontend Tools](https://docs.copilotkit.ai/frontend-tools) | Primary: official documentation | 2026-05-08 |
| [CopilotKit Docs — Tool Rendering](https://docs.copilotkit.ai/generative-ui/tool-rendering) | Primary: official documentation | 2026-05-08 |
| [CopilotKit Docs — Headless UI](https://docs.copilotkit.ai/headless) | Primary: official documentation | 2026-05-08 |
| [CopilotKit Docs — Programmatic Control](https://docs.copilotkit.ai/programmatic-control) | Primary: official documentation | 2026-05-08 |
| HelixOS source: `package.json` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `components/features/jarvis/jarvis-threads.tsx` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `packages/core/agents/src/voltagent-client.ts` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `app/api/agents/jarvis/route.ts` | Primary: internal codebase | 2026-05-08 |
| HelixOS source: `lib/hooks/use-signal-discovery.ts` | Primary: internal codebase | 2026-05-08 |
| [ag-ui-evaluation.md](./ag-ui-evaluation.md) | Internal: companion evaluation | 2026-05-08 |
