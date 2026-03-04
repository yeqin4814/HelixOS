# JARVIS LLM-Powered UI — Design Document

> **Date**: March 3, 2026  
> **Module**: CDO / Helix Command HUD  
> **Pattern**: Tool-Use Rendering + Voice-First + Modal Theater

---

## 1. Vision

Transform the CDO Helix Command HUD from a static dashboard into an **LLM-controlled dynamic UI** where a voice-activated AI agent summons React components on demand via tool calls, rendering them as elegant holographic-style modal projections from the central HelixCore orb.

The CDO speaks naturally — "Show me quality issues across oncology" or "What's important for me today?" — and JARVIS responds by orchestrating the UI: opening panels, composing briefings, and narrating findings aloud.

---

## 2. Architecture

```
┌──────────────────────────────────────────────────────┐
│                    CDO HUD Page                       │
│                                                       │
│  ┌─────────┐   ┌──────────────┐   ┌───────────────┐ │
│  │ Tactical │   │  HelixCore   │   │  Decision Log │ │
│  │ Sidebar  │   │  + VoiceOrb  │   │  + Chat Panel │ │
│  └─────────┘   └──────┬───────┘   └───────────────┘ │
│                        │                              │
│              ┌─────────▼──────────┐                   │
│              │   JarvisEngine     │                   │
│              │  (React Context)   │                   │
│              │                    │                   │
│              │  • voice state     │                   │
│              │  • active modals   │                   │
│              │  • conversation    │                   │
│              │  • tool registry   │                   │
│              └─────────┬──────────┘                   │
│                        │                              │
│              ┌─────────▼──────────┐                   │
│              │  ModalTheater      │                   │
│              │  (AnimatePresence)  │                   │
│              │                    │                   │
│              │  Renders 1-N       │                   │
│              │  component modals  │                   │
│              └────────────────────┘                   │
└──────────────────────────────────────────────────────┘
```

### Core Pieces

1. **JarvisEngine** — React Context + `useReducer` holding all state: voice capture, conversation history, active modals array, and the tool registry. When the LLM responds with tool calls, the engine dispatches `OPEN_MODAL` actions with the component name + props.

2. **ModalTheater** — Portal-based overlay that renders summoned components as glass-morphic panels. Uses `AnimatePresence` for dramatic entrance/exit originating from the HelixCore center. Supports auto-tiling for multi-tool responses.

3. **VoiceOrb** — Replaces the static HelixCore center with an interactive voice capture surface. Tap to listen, rings react to audio amplitude, transcription streams in real-time.

**Key constraint**: The LLM never touches React directly. It returns structured tool calls → the engine resolves them via the registry → ModalTheater renders the matched components.

---

## 3. Tool Registry

A plain TypeScript map connecting LLM tool names to React components:

```typescript
// lib/jarvis/tool-registry.ts

interface ToolRegistryEntry {
    schema: z.ZodType
    component: React.LazyExoticComponent<React.ComponentType<any>>
    description: string
    modalSize: "full" | "large" | "medium" | "compact"
}

const TOOL_REGISTRY: Record<string, ToolRegistryEntry> = {
    showDailyBriefing: {
        schema: z.object({}),
        component: lazy(() => import("@/components/domain/jarvis/panels/daily-briefing")),
        description: "Show the CDO's prioritized daily briefing across all modules",
        modalSize: "full",
    },
    showQualityKPIs: {
        schema: z.object({ domain: z.string().optional() }),
        component: lazy(() => import("@/components/domain/jarvis/panels/quality-panel")),
        description: "Show quality metrics, scores, and critical issues",
        modalSize: "large",
    },
    showDataLineage: {
        schema: z.object({ assetId: z.string(), depth: z.number().default(3) }),
        component: lazy(() => import("@/components/domain/jarvis/panels/lineage-panel")),
        description: "Show the data lineage graph for a specific asset",
        modalSize: "full",
    },
    showRiskRadar: {
        schema: z.object({ timeframe: z.enum(["24h","7d","30d"]).default("7d") }),
        component: lazy(() => import("@/components/domain/jarvis/panels/risk-panel")),
        description: "Show the governance risk radar with active threats",
        modalSize: "medium",
    },
    showIncidents: {
        schema: z.object({ severity: z.enum(["all","sev1","sev2"]).default("all") }),
        component: lazy(() => import("@/components/domain/jarvis/panels/incidents-panel")),
        description: "Show active incidents from the triage hub",
        modalSize: "large",
    },
    showComparisonGrid: {
        schema: z.object({ useCase: z.string().default("General") }),
        component: lazy(() => import("@/components/domain/jarvis/panels/comparison-panel")),
        description: "Show vendor data source comparison grid",
        modalSize: "full",
    },
    showPolicyCompliance: {
        schema: z.object({ policyId: z.string().optional() }),
        component: lazy(() => import("@/components/domain/jarvis/panels/compliance-panel")),
        description: "Show policy compliance status and violations",
        modalSize: "large",
    },
    showEvidenceGaps: {
        schema: z.object({ studyId: z.string().optional() }),
        component: lazy(() => import("@/components/domain/jarvis/panels/evidence-panel")),
        description: "Show evidence gap analysis for a study",
        modalSize: "large",
    },
    showAssetDetail: {
        schema: z.object({ assetId: z.string() }),
        component: lazy(() => import("@/components/domain/jarvis/panels/asset-panel")),
        description: "Deep-dive on a specific data asset",
        modalSize: "medium",
    },
    showTrialVelocity: {
        schema: z.object({}),
        component: lazy(() => import("@/components/domain/jarvis/panels/trial-panel")),
        description: "Show clinical trial pipeline velocity and enrollment",
        modalSize: "medium",
    },
}
```

### Flow

1. User says: "What's important for me today?"
2. Voice → transcription → LLM receives text
3. LLM decides to call `showDailyBriefing()` (no params)
4. Engine looks up `TOOL_REGISTRY.showDailyBriefing`
5. `DailyBriefing` component mounts inside ModalTheater
6. Component fetches cross-module data and renders prioritized executive summary

### Multi-Tool

User says: "Show me quality and lineage for the oncology EHR asset"
LLM calls two tools: `showQualityKPIs({ domain: "oncology" })` + `showDataLineage({ assetId: "comp-1" })`. ModalTheater tiles them side-by-side.

---

## 4. Voice Interaction — HelixCore States

The HelixCore orb has four visual states:

```
  ┌─────────┐   tap/click    ┌───────────┐
  │  IDLE   │──────────────▶│ LISTENING  │
  │         │               │            │
  │ Slow    │◀──────────────│ Rings react│
  │ rings,  │   silence/    │ to audio   │
  │ soft    │   tap again   │ amplitude  │
  │ glow    │               │            │
  └─────────┘               └─────┬──────┘
       ▲                          │ speech ends
       │                          ▼
  ┌────┴──────┐             ┌───────────┐
  │ PRESENTING│◀────────────│ THINKING  │
  │           │  tools      │           │
  │ Rings     │  resolved   │ Rings     │
  │ expand    │             │ accelerate│
  │ outward,  │             │ glow      │
  │ modals    │             │ intensifies│
  │ emerge    │             │ "scanning"│
  └───────────┘             └───────────┘
```

| State | Rings | Core Glow | Audio | UI Effect |
|-------|-------|-----------|-------|-----------|
| IDLE | Slow rotation, 0.2 opacity | Soft pulse every 3s | — | "Awaiting CDO Directive" |
| LISTENING | React to mic amplitude | Teal waveform glow | Live transcription below orb | Rings pulse with voice |
| THINKING | 2× speed, slight blur | 0.7 opacity | — | "Analyzing…" + reasoning trace |
| PRESENTING | Burst outward, settle at 1.2× | White flash → settle | Optional TTS | Modals animate from center |

### Voice Capture

- Primary: Web Speech API (`webkitSpeechRecognition`) for real-time transcription with interim results
- Fallback: MediaRecorder → send audio blob to Whisper API endpoint
- Audio analyser node feeds amplitude data to ring animations at 60fps

---

## 5. Modal Theater

### Modal Sizes

| Size | Dimensions | Use Case |
|------|-----------|----------|
| `full` | 95vw × 85vh | Daily Briefing, Lineage Graph |
| `large` | 55vw × 75vh | Quality KPIs, Incidents |
| `medium` | 40vw × 65vh | Risk Radar, Asset Detail |
| `compact` | 25vw × 45vh | Quick stats, confirmations |

### Modal Shell Anatomy

```
┌─ Glass Panel ──────────────────────────────────┐
│ ┌─ Header ───────────────────────────────────┐ │
│ │ 🟢 Quality Intelligence          ✕  □  ─  │ │
│ │ "Domain: Oncology"    Summoned 2s ago      │ │
│ └────────────────────────────────────────────┘ │
│                                                │
│  ┌─ Content (Lazy-loaded component) ────────┐  │
│  │                                          │  │
│  │   React component renders with full      │  │
│  │   interactivity. Receives LLM tool       │  │
│  │   params as props.                       │  │
│  │                                          │  │
│  └──────────────────────────────────────────┘  │
│                                                │
│ ┌─ Footer ───────────────────────────────────┐ │
│ │ 💬 "Ask follow-up..."     📌 Pin  📤 Share│ │
│ └────────────────────────────────────────────┘ │
└────────────────────────────────────────────────┘
```

### Visual Treatment

- Glass-morphic: `bg-slate-950/60 backdrop-blur-2xl border border-white/10`
- Entrance: Scale 0.3 → 1.0, opacity 0 → 1, origin = screen center (orb)
- Stackable: `JarvisEngine` tracks `activeModals[]`, new modals auto-tile via CSS grid
- Follow-up input: Mini prompt per modal footer for panel-specific refinements
- Pin: Persist modal across conversations
- Drag: Draggable for spatial arrangement

---

## 6. Daily Briefing

When the CDO asks "What's important for me today?", the LLM aggregates signals across all modules:

### Data Sources

- Quality Center → critical issues, score trends
- Triage Hub → active incidents by severity
- Marketplace → expiring contracts, new datasets
- Policy Center → compliance violations
- Pipeline Watch → trial enrollment, delays
- Evidence Center → gap analysis alerts

### Briefing Layout

```
┌─ Daily Briefing ─ March 3, 2026 ──────────────────────┐
│                                                         │
│  🔊 "Good morning. Three items need your attention..."  │
│  ━━━━━━━━━━━━━━━━━━━━━━░░░░░░░░░  (TTS playback bar)   │
│                                                         │
│  ┌─ 🔴 CRITICAL ──────────────────────────────────────┐ │
│  │ PHI Leak in Commercial Dataset (Sev1)              │ │
│  │ Detected 12m ago • Impact: HIGH                    │ │
│  │ [Open Incident ▸]  [Assign ▸]  [Ask JARVIS ▸]     │ │
│  └────────────────────────────────────────────────────┘ │
│                                                         │
│  ┌─ 🟠 NEEDS ATTENTION ───────────────────────────────┐ │
│  │ ● Quality score dropped 4pts for Oncology EHR      │ │
│  │ ● IQVIA contract renewal in 14 days                │ │
│  │ ● Policy "GDPR-Data-Retention" non-compliant       │ │
│  │ [Deep Dive ▸] opens its own panel                  │ │
│  └────────────────────────────────────────────────────┘ │
│                                                         │
│  ┌─ 🟢 ON TRACK ──────────────────────────────────────┐ │
│  │ ● Trial Phase III: +2 sites enrolled this week     │ │
│  │ ● 142 quality rules passing (98.6%)                │ │
│  │ ● 3 new data products published                    │ │
│  └────────────────────────────────────────────────────┘ │
│                                                         │
│  ┌─ 📊 Key Metrics ─────────────────────────────────┐   │
│  │ Quality 92▲  Trust 96→  Incidents 4▼  Coverage 89▲│  │
│  └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Key Behaviors

- **LLM-narrated**: The LLM writes the spoken summary AND ranks items by urgency. It editorializes: "The PHI leak is your top priority."
- **Actionable**: Every item has contextual actions. "Deep Dive" opens another modal via tool-use (recursive).
- **TTS playback**: Spoken briefing plays automatically with progress bar.
- **Time-aware**: Morning vs. afternoon tone — "Good morning" vs. "End-of-day wrap-up."

---

## 7. Implementation Plan

### Phase 1: Foundation — JarvisEngine + Modal Theater

| Task | File | Description |
|------|------|-------------|
| 1.1 | `lib/jarvis/types.ts` | Core types: `JarvisState`, `ModalInstance`, `ToolRegistryEntry`, `VoiceState` |
| 1.2 | `lib/jarvis/tool-registry.ts` | Tool registry map with Zod schemas, lazy components, modal sizes |
| 1.3 | `components/domain/jarvis/engine/jarvis-context.tsx` | React Context + `useReducer` — `OPEN_MODAL`, `CLOSE_MODAL`, `PIN_MODAL`, `SET_VOICE_STATE`, `ADD_MESSAGE` |
| 1.4 | `components/domain/jarvis/engine/modal-theater.tsx` | Portal overlay — glass-morphic shells, AnimatePresence entrance from center, CSS grid auto-tiling, drag support |
| 1.5 | `components/domain/jarvis/engine/modal-shell.tsx` | Shared wrapper: header, Suspense content slot, footer with follow-up/pin/share |

**Demo**: Button dispatches `OPEN_MODAL({ tool: "showRiskRadar" })` → panel animates from orb.

### Phase 2: Voice Orb — Listening & Transcription

| Task | File | Description |
|------|------|-------------|
| 2.1 | `lib/jarvis/voice-capture.ts` | Hook: `useVoiceCapture()` — Web Speech API + Whisper fallback. Returns `{ transcript, isListening, amplitude, start, stop }` |
| 2.2 | `components/domain/jarvis/voice-orb.tsx` | Interactive orb center — tap to listen, rings react to amplitude, live transcript overlay |
| 2.3 | Update `helix-core.tsx` | Accept `voiceState` prop, drive ring animations from 4-state machine |

**Demo**: Tap orb, speak, see live transcription + reactive rings. No LLM yet.

### Phase 3: LLM Integration — Tool-Use Loop

| Task | File | Description |
|------|------|-------------|
| 3.1 | `lib/jarvis/jarvis-agent.ts` | Server action: conversation → LLM with tool definitions from registry → `{ text, toolCalls }` |
| 3.2 | `components/domain/jarvis/engine/jarvis-orchestrator.tsx` | Voice transcript → agent → parse tool calls → dispatch modals → pipe text to chat |
| 3.3 | Update `chat-panel.tsx` | Connect to JarvisEngine context, display conversation + reasoning traces |

**Demo**: Say "Show me the risk radar" → LLM calls tool → modal animates from orb.

### Phase 4: Daily Briefing + Panel Components

| Task | File | Description |
|------|------|-------------|
| 4.1 | `lib/jarvis/briefing-aggregator.ts` | Server function aggregating quality, incidents, pipeline, compliance, contracts → `BriefingPayload` |
| 4.2 | `components/domain/jarvis/panels/daily-briefing.tsx` | Full-modal briefing: critical/attention/on-track sections, sparklines, TTS bar, deep-dive actions |
| 4.3 | `components/domain/jarvis/panels/quality-panel.tsx` | Quality KPIs + issues (wraps Quality Center) |
| 4.4 | `components/domain/jarvis/panels/incidents-panel.tsx` | Active incidents (wraps Triage Hub) |
| 4.5 | `components/domain/jarvis/panels/lineage-panel.tsx` | Lineage graph (wraps Lineage page) |
| 4.6 | `lib/jarvis/tts.ts` | `useTTS({ text, autoPlay })` via Web Speech Synthesis API |

**Demo**: "What's important today?" → full executive briefing with TTS narration.

### Phase 5: Polish & Multi-Modal

| Task | Description |
|------|-------------|
| 5.1 | Multi-tool tiling: 2+ modals auto-arrange in CSS grid |
| 5.2 | Modal drag-to-rearrange with Framer Motion Reorder |
| 5.3 | Per-modal follow-up input: refine a panel via footer prompt |
| 5.4 | Pin/unpin modals to persist across conversations |
| 5.5 | PRESENTING → IDLE ring retraction animation |
| 5.6 | Error states: mic denied, LLM timeout, tool not found |
| 5.7 | E2E tests with Playwright |

---

## 8. Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| LLM → UI pattern | Tool-Use Rendering | Type-safe, predictable, reuses existing components |
| Rendering surface | Modal Theater | Preserves ambient HUD, dramatic projection effect |
| Input modality | Voice-first + text fallback | Immersive JARVIS feel, practical fallback |
| Component scope | Platform-wide | CDO HUD as unified command surface for all modules |
| Voice API | Web Speech API + Whisper fallback | Real-time transcription with broad compatibility |
| TTS | Web Speech Synthesis API | Zero-dependency, built into browsers |
| State management | React Context + useReducer | Fits complexity level without external deps |
| Animation | Framer Motion AnimatePresence | Already in use, perfect for modal lifecycle |
| Code splitting | React.lazy + Suspense | Panels load on demand, fast initial HUD load |
