# Helix OS: Architecture Overview

Updated: June 2026

Helix OS is a unified, persona-driven operating system for data, evidence, governance, and AI operations in regulated life sciences settings. The platform is designed as an enterprise multi-agent system with explicit orchestration, guardrails, and human approval surfaces.

---

## 1. Architectural Philosophy: Signal, Control, and Execution

Helix OS is built around a signal-first strategy: convert fragmented operational telemetry, policy state, and evidence activity into decision-ready outputs.

Core principles:
- Signal over raw table access: prioritize actionability and confidence, not data volume.
- Governance by default: policy, access, and traceability are embedded in runtime paths.
- Multi-agent execution with explicit orchestration: route, execute, synthesize, and verify across specialized agents.
- Human-in-the-loop by design: high-risk decisions expose approval and override controls.
- Persona-aware interaction: interfaces adapt density and interaction model by mission context.

---

## 2. Foundation Model: Runtime Layers

Helix OS currently operates as a layered runtime with clear separation of concerns.

### Layer 1: Experience and Interaction
- Next.js App Router experience surfaces across management, evidence, quality, marketplace, insights, governance, and safety domains.
- Persona-centric workspaces with specialized interaction density.
- Generative UI surfaces for agent-guided workflows and approval interactions.

### Layer 2: API and Application Services
- Next.js server routes and server actions for domain services and integrations.
- Better Auth based identity and authorization boundary.
- Domain route families include agent, evidence, governance, marketplace, connectors, diagnostics, and protocol surfaces.

### Layer 3: Orchestration and Multi-Agent Runtime
- Platform agent registry exposes 11 platform agents through a single facade.
- Orchestration patterns combine:
  - LangGraph workflow graphs for stateful execution.
  - AbstractOrchestrator lifecycle pipeline for middleware-driven execution.
- Core execution concerns include routing, checkpointing, retries, synthesis, and guardrail middleware.

### Layer 4: Data and Semantic Substrate
- Local and cloud SQLite/LibSQL runtime with Turso synchronization workflows.
- OMOP-aligned model surfaces and enterprise schema alignment.
- EASL semantic substrate provides cross-agent context and shared semantics.

### Layer 5: External Systems and Tooling
- External biomedical, enterprise, and warehouse integrations.
- MCP and connector-driven tool invocation model.
- Research and protocol workflows integrate external sources and internal governance signals.

---

## 3. Multi-Agent System: Current Architecture State

Helix OS currently exposes 11 platform agents:
- quality-agent
- policy-agent
- access-agent
- kpi-agent
- search-agent
- insights-agent
- marketplace-agent
- registry-agent
- semantic-agent
- evidence-agent
- team-agent

### 3.1 Orchestration Modes

1. LangGraph workflow orchestration
- Used for stateful multi-step execution graphs.
- Common graph concerns: START/END transitions, route nodes, execute nodes, synthesize nodes, checkpointing.
- Present across multiple orchestration graphs in core agent runtime.

2. AbstractOrchestrator lifecycle orchestration
- Middleware pipeline before and after execution.
- Runtime hooks support guardrails, tracing, and controlled execution context.

3. Agent registry facade
- Centralized platform registry with lazy registration for selected orchestrators.
- Uniform metadata and fleet retrieval for control-plane visibility.

### 3.2 Runtime Control Primitives

The current agent framework uses explicit control primitives:
- Intent routing and task dispatch.
- Stateful graph execution with checkpoint-aware progression.
- Synthesis stage for structured outputs.
- Guardrails and policy checks in middleware.
- Human approval surface integration for high-impact actions.

---

## 4. Generative UI and Human Approval Surface

Generative UI is part of the architecture, not just a front-end convenience.

Current direction:
- Agent state and workflow status are rendered into adaptive UI cards and guided interaction flows.
- CopilotKit runtime and AG-UI compatible dependencies support agent-native interaction patterns.
- Safety and workflow panels demonstrate agent-state-backed UI composition.

Human-in-the-loop model:
- Approval, override, and feedback actions are explicit interaction events.
- Agent execution and UI confirmation loops are treated as one control path.
- High-risk operations require visible control and confirmation surfaces.

---

## 5. Persona and Module Topology

Helix OS groups capability delivery by mission-oriented modules and personas.

Representative module areas:
- Executive and management command experiences.
- Evidence and research workspaces.
- Data quality and governance centers.
- Marketplace and insight experiences.
- Safety and protocol operation surfaces.

Representative persona modes:
- Leadership and management operations.
- Data operations and triage.
- Discovery and analytics users.
- Scientific and evidence generation users.
- Compliance and governance operators.

---

## 6. Core Technology Stack (Current)

Application framework:
- Node.js 20+ runtime with npm workspaces for monorepo package orchestration
- Next.js 16.1.6 (App Router) for UI surfaces, route handlers, and server actions
- React 19.2.3 for client and server component rendering
- TypeScript 5.x across app, services, packages, and operational scripts

AI and agent runtime:
- LangGraph runtime via @langchain/langgraph
- LangChain core/community integrations
- Platform orchestrators and middleware in packages/core/agents

Agent-native UI/runtime:
- CopilotKit runtime and react-core integrations
- AG-UI client dependency

Security and identity:
- better-auth

Data and persistence:
- better-sqlite3 for local operational SQLite access (default local path uses helix.db)
- @libsql/client for LibSQL/Turso remote synchronization and cloud execution paths
- DB operational scripts implemented in TypeScript (tsx/ts-node), including sync, seed, and bootstrap flows

MCP server integration:
- MCP client layer for agent-to-tool invocation with session-aware transport semantics
- Nexus-hosted MCP endpoints in runtime flows, including Medical MCP and Open Notebook MCP
- Wiki Compiler and PubMed-oriented MCP tooling in agent tool surfaces

Enterprise data connectors:
- Connector route family under app/api/connectors for enterprise system access
- Current connector surfaces include Athena, Collibra, Databricks, Snowflake, and DQ workflows
- Connector model is used to normalize external enterprise metadata and analytics signals into Helix runtime paths

Observability and integration tooling:
- Langfuse and langfuse-langchain
- Enterprise and scientific connector surfaces via route and service layers

---

## 7. API and Integration Surfaces

The API layer is organized by domain route families under app/api, including:
- agents
- auth
- connectors
- diagnostics
- evidence and evidence-center
- insights
- marketplace
- health
- protocol and protocols
- safety
- copilotkit
- nexus and omop

Integration model:
- Domain APIs orchestrate internal agents plus external systems.
- Connector-first pattern for enterprise data and tooling.
- Dedicated health and diagnostics routes support operational visibility.

---

## 8. Data, Semantic, and Governance Model

Current state emphasizes strong coupling between data operations and governance controls.

Data model characteristics:
- SQLite/LibSQL operational store patterns with cloud synchronization.
- OMOP-aligned schema footprints in project artifacts and migration paths.
- Persistent study and evidence workflow state.

Semantic model characteristics:
- EASL domain types and EASL-oriented workspace surface.
- Shared context and semantic continuity across agents.

Governance characteristics:
- Policy, access, and quality controls represented as active agent domains.
- Runtime verification loops between orchestration, UI, and control outcomes.
- Traceability and control posture are first-class architecture requirements.

---

## 9. Active Evolution Areas

Areas under active refinement:
- Full convergence of orchestration patterns around LangGraph state semantics.
- Stronger typed readiness and fleet-health contract surfaces.
- Expanded generative UI coverage across more domain workspaces.
- Continued hardening of policy-aware, multi-agent execution for regulated workflows.

This document is architecture-level guidance and should be read together with implementation-level artifacts such as platform agent registry, orchestration graphs, route families, and architecture review findings.
